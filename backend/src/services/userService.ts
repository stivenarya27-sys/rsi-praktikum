import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { compare as compareBcrypt } from 'bcryptjs';

import jwt from 'jsonwebtoken';

import {
  UserRepository,
  type Role,
} from '../repositories/userRepository.ts';

import { AppError } from '../utils/errors.ts';

import type { ClientInfo } from '../utils/clientInfo.ts';
import { AuditService } from './auditService.ts';
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function isScryptHash(value: string): boolean {
  const [salt, hash, extra] = value.split(':');
  return (
    extra === undefined &&
    /^[\da-f]{32}$/i.test(salt ?? '') &&
    /^[\da-f]{64}$/i.test(hash ?? '')
  );
}

function isBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value);
}

async function passwordMatches(
  password: string,
  storedPassword: string,
): Promise<boolean> {
  if (isScryptHash(storedPassword)) {
    const [salt, storedHash] = storedPassword.split(':');
    const providedHash = scryptSync(password, salt, 32);
    const expectedHash = Buffer.from(storedHash, 'hex');
    return (
      expectedHash.length === providedHash.length &&
      timingSafeEqual(expectedHash, providedHash)
    );
  }

  if (isBcryptHash(storedPassword)) {
    return compareBcrypt(password, storedPassword);
  }

  const provided = Buffer.from(password, 'utf8');
  const stored = Buffer.from(storedPassword, 'utf8');
  return provided.length === stored.length && timingSafeEqual(provided, stored);
}

export class UserService {
  private repo: UserRepository;
  private audit: AuditService;

  constructor(
    repo: UserRepository = new UserRepository(),
    audit: AuditService = new AuditService(),
  ) {
    this.repo = repo;
    this.audit = audit;
  }

  async getAll(params: {
    role?: Role;
    page: number;
    limit: number;
  }) {
    return this.repo.findAll(params);
  }

  // REGISTER
  async create(input: {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  }) {
    if (!input.name || !input.email || !input.password) {
      throw new AppError(
        400,
        'name, email, dan password wajib diisi',
      );
    }

    // Register publik hanya membuat customer
    const role: Role = 'customer';

    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();

    const row = await this.repo.create({
      name,
      email,
      passwordHash: hashPassword(input.password),
      role,
    });

    if (!row) {
      throw new AppError(500, 'Gagal membuat user');
    }

    const { passwordHash, ...safeUser } = row;

    return safeUser;
  }

  // LOGIN
  async login(
    input: {
      email?: string;
      password?: string;
    },
    client: ClientInfo = { ip: null, userAgent: null },
  ) {
    if (!input.email || !input.password) {
      throw new AppError(
        400,
        'Email dan password wajib diisi',
      );
    }

    const email = input.email.trim().toLowerCase();
    let user = await this.repo.findByEmail(email);

    if (!user) {
      throw new AppError(401, 'Email atau password salah');
    }

    if (!(await passwordMatches(input.password, user.passwordHash))) {
      // Password salah pada akun yang ada: catat LOGIN dengan result failed
      await this.audit.recordAuth('LOGIN', user, client, 'failed');
      throw new AppError(401, 'Email atau password salah');
    }

    if (!isScryptHash(user.passwordHash)) {
      const updated = await this.repo.updatePasswordHash(
        user.id,
        user.passwordHash,
        hashPassword(input.password),
      );
      if (!updated) {
        const latestUser = await this.repo.findByEmail(email);
        if (
          !latestUser ||
          !(await passwordMatches(input.password, latestUser.passwordHash))
        ) {
          throw new AppError(401, 'Email atau password salah');
        }
        user = latestUser;
      }
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new AppError(500, 'JWT_SECRET belum dikonfigurasi');
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      secret,
      {
        expiresIn: '1h',
      },
    );

        // Best-effort: kegagalan menulis audit tidak menggagalkan login
    await this.audit.recordAuth('LOGIN', user, client, 'success');

    const { passwordHash, ...safeUser } = user;

    return {
      user: safeUser,
      token,
    };
  }

  // LOGOUT
  // Token JWT bersifat stateless, jadi backend hanya mencatat audit LOGOUT.
  // Client menghapus token. Kegagalan audit tidak menggagalkan logout.
  async logout(user: { id: number; role: Role }, client: ClientInfo) {
    await this.audit.recordAuth('LOGOUT', user, client, 'success');
  }

  // GET USER BERDASARKAN ID
  async getById(id: number) {
    const user = await this.repo.findById(id);

    if (!user) {
      throw new AppError(404, 'User tidak ditemukan');
    }

    return user;
  }
}
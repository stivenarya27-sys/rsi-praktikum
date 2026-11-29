import {
  StallRepository,
  type CreateStallInput,
  type FindAllParams,
} from '../repositories/stallRepository.ts';
import { MenuItemRepository } from '../repositories/menuItemRepository.ts';
import { ReviewRepository } from '../repositories/reviewRepository.ts';
import type { Role } from '../repositories/userRepository.ts';
import type { MenuItemDto, StallResponseDto } from '../dtos/stallDto.ts';
import { getDb } from '../db/index.ts';
import { AuditService } from './auditService.ts';

type StallRow = NonNullable<Awaited<ReturnType<StallRepository['findById']>>>;

export class StallService {
  private stallRepository: StallRepository;
  private menuItemRepository: MenuItemRepository;
  private reviewRepository: ReviewRepository;
  private audit: AuditService;

  constructor(
    stallRepository: StallRepository = new StallRepository(),
    menuItemRepository: MenuItemRepository = new MenuItemRepository(),
    reviewRepository: ReviewRepository = new ReviewRepository(),
    audit: AuditService = new AuditService(),
  ) {
    this.stallRepository = stallRepository;
    this.menuItemRepository = menuItemRepository;
    this.reviewRepository = reviewRepository;
    this.audit = audit;
  }

  // Mapping row DB -> DTO API (sekaligus logika bisnis isPopular).
  private toDto(row: StallRow): StallResponseDto {
    const avgRating = Number(row.avgRating);
    return {
      id: row.id,
      ownerId: row.ownerId,
      name: row.name,
      category: row.category,
      location: row.location,
      description: row.description,
      avgRating,
      reviewCount: row.reviewCount,
      isPopular: avgRating >= 4.7,
    };
  }

  async getAllStalls(params: FindAllParams) {
    const { rows, total } = await this.stallRepository.findAll(params);
    return { data: rows.map((row) => this.toDto(row)), total };
  }

  async getStallById(id: number): Promise<StallResponseDto> {
    const row = await this.stallRepository.findById(id);
    if (!row) throw new Error('STALL_NOT_FOUND');
    return this.toDto(row);
  }

  async getStallMenus(id: number): Promise<MenuItemDto[]> {
    const row = await this.stallRepository.findById(id);
    if (!row) throw new Error('STALL_NOT_FOUND');
    return this.menuItemRepository.findByStallId(id);
  }

  async createStall(
    input: CreateStallInput,
    actorId: number,
  ): Promise<StallResponseDto> {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const row = await this.stallRepository.create(input, transaction);
      if (!row) throw new Error('STALL_NOT_FOUND');
      await this.audit.recordMutation(
        {
          userId: actorId,
          action: 'CREATE_STALL',
          targetTable: 'STALLS',
          targetId: row.id,
          metadata: { fields: ['name', 'category', 'location', 'description'] },
        },
        transaction,
      );
      return this.toDto(row);
    });
  }

  async updateStall(
    id: number,
    input: Partial<CreateStallInput>,
    user: { id: number; role: Role },
  ): Promise<StallResponseDto> {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const existing = await this.stallRepository.findById(id, transaction);
      if (!existing) throw new Error('STALL_NOT_FOUND');

      // Owner hanya boleh mengubah warung miliknya. Admin bebas.
      if (user.role === 'owner' && existing.ownerId !== user.id) {
        throw new Error('FORBIDDEN_NOT_OWNER');
      }

      const row = await this.stallRepository.update(id, input, transaction);
      if (!row) throw new Error('STALL_NOT_FOUND');
      await this.audit.recordMutation(
        {
          userId: user.id,
          action: 'UPDATE_STALL',
          targetTable: 'STALLS',
          targetId: id,
          metadata: { changedFields: Object.keys(input) },
        },
        transaction,
      );
      return this.toDto(row);
    });
  }

  async deleteStall(id: number, actorId: number): Promise<StallResponseDto> {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const existing = await this.stallRepository.findById(id, transaction);
      if (!existing) throw new Error('STALL_NOT_FOUND');

      const menus = await this.menuItemRepository.findByStallId(id, transaction);
      const reviews = await this.reviewRepository.findByStallId(id, transaction);

      for (const menu of menus) {
        await this.audit.recordMutation(
          {
            userId: actorId,
            action: 'DELETE_MENU',
            targetTable: 'MENU_ITEMS',
            targetId: menu.id,
            metadata: { cascadeFromStallId: id },
          },
          transaction,
        );
      }

      for (const review of reviews) {
        await this.audit.recordMutation(
          {
            userId: actorId,
            action: 'DELETE_REVIEW',
            targetTable: 'REVIEWS',
            targetId: review.id,
            metadata: { cascadeFromStallId: id },
          },
          transaction,
        );
      }

      const row = await this.stallRepository.remove(id, transaction);
      if (!row) throw new Error('STALL_NOT_FOUND');
      await this.audit.recordMutation(
        {
          userId: actorId,
          action: 'DELETE_STALL',
          targetTable: 'STALLS',
          targetId: id,
          metadata: {
            cascadedMenuCount: menus.length,
            cascadedReviewCount: reviews.length,
          },
        },
        transaction,
      );
      return this.toDto(row);
    });
  }
}
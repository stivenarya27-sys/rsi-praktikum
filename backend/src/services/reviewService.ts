import {
  ReviewRepository,
  type ReviewInput,
} from '../repositories/reviewRepository.ts';
import { StallRepository } from '../repositories/stallRepository.ts';
import { AppError } from '../utils/errors.ts';
import { getDb } from '../db/index.ts';
import { AuditService } from './auditService.ts';

export class ReviewService {
  constructor(
    private readonly repository: ReviewRepository = new ReviewRepository(),
    private readonly stallRepository: StallRepository = new StallRepository(),
    private readonly audit: AuditService = new AuditService(),
  ) {}

  async getReviews() {
    return this.repository.findAll();
  }

  async createReview(input: ReviewInput) {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const stall = await this.stallRepository.findById(input.stallId, transaction);
      if (!stall) throw new AppError(404, 'Data warung tidak ditemukan');

      const review = await this.repository.create(input, transaction);
      if (!review) throw new AppError(500, 'Gagal membuat review');
      await this.audit.recordMutation(
        {
          userId: input.userId,
          action: 'CREATE_REVIEW',
          targetTable: 'REVIEWS',
          targetId: review.id,
          metadata: { fields: ['rating', 'comment'] },
        },
        transaction,
      );
      return review;
    });
  }

  async deleteReview(id: number, actorId: number) {
    const db = await getDb();
    return db.transaction(async (transaction) => {
      const existing = await this.repository.findById(id, transaction);
      if (!existing) return undefined;

      const deleted = await this.repository.remove(id, transaction);
      if (!deleted) return undefined;
      await this.audit.recordMutation(
        {
          userId: actorId,
          action: 'DELETE_REVIEW',
          targetTable: 'REVIEWS',
          targetId: id,
          metadata: { fields: ['rating', 'comment'] },
        },
        transaction,
      );
      return deleted;
    });
  }
}
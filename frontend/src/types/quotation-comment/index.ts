type QuotationCommentType = {
  id: number;
  comment: string;
  followUpDate?: string | null;
  quotationId: number;
  userId: number;
  createdAt: string;
  user?: {
    id: number;
    name: string;
  } | null;
};

export type { QuotationCommentType };

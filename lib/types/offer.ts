export type TagCategory =
  | 'purpose'
  | 'interest'
  | 'composition'
  | 'dietary'
  | 'timing'
  | 'region';

export type Tag = {
  id: string;
  label: string;
  category: TagCategory;
  description?: string;
};

export type ApprovalMode = 'manual' | 'auto';
export type PaymentMode = 'hotel_side' | 'stripe_link';
export type OfferStatus = 'draft' | 'active' | 'paused' | 'archived';

export type Offer = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  main_image_url: string;
  sub_image_urls: string[];
  price: number;
  currency: 'JPY';
  payment_mode: PaymentMode;
  stripe_payment_link_url?: string;
  tag_ids: string[];
  custom_tags: string[];
  approval_mode: ApprovalMode;
  inventory_cap: number;
  inventory_consumed: number;
  valid_from: string;
  valid_to: string;
  status: OfferStatus;
  created_at: string;
  updated_at: string;
};

export type OfferTemplate = {
  id: string;
  name: string;
  category_label: string;
  description_short: string;
  default_subtitle: string;
  default_description: string;
  default_tag_ids: string[];
  default_price_min: number;
  default_price_max: number;
  emoji: string;
};

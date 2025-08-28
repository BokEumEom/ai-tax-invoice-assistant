
export enum TaxType {
  VAT = 'VAT',
  Withholding = 'WITHHOLDING',
  Exempt = 'EXEMPT',
  Acquisition = 'ACQUISITION',
  Property = 'PROPERTY',
  Other = 'OTHER',
}

export interface Invoice {
  id: string;
  fileName: string;
  fileData: string;
  fileType: string;
  supplyDate: string;
  supplyAmount: number;
  taxAmount: number;
  totalAmount: number;
  companyName: string;
  isVerified: boolean;
  taxType?: TaxType;
}

export interface TaxEvent {
  id: string;
  title: string;
  date: Date;
  type: 'filing' | 'settlement';
  description: string;
  amount?: number;
}

export enum NotificationChannel {
    Slack = 'Slack',
    Teams = 'Teams',
    Email = 'Email',
    App = 'App'
}

export type NotificationSettings = {
  [key in NotificationChannel]: {
    enabled: boolean;
    timing: string;
    webhookUrl?: string; // For Teams
  };
};
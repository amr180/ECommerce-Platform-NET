export interface SettingsOverview {
  webhookIngress: { percent: number; label: string; detail: string };
  gatewayEndpoints: { label: string; status: string; detail: string };
  taxEngine: { label: string; scope: string; detail: string };
  accessPolicy: { percent: number; status: string; detail: string };
  clusterLabel: string;
}

export interface GatewayFact {
  label: string;
  value: string;
}

export interface PaymentGateway {
  id: string;
  initials: string;
  name: string;
  badge: string;
  description: string;
  enabled: boolean;
  liveMode: boolean;
  facts: GatewayFact[];
  tags: string[];
  footerNote?: string;
  actionLabel: string;
}

export interface WalletIntegration {
  id: string;
  icon?: string;
  initials?: string;
  name: string;
  enabled: boolean;
  description: string;
  tags: string[];
}

export interface PayoutRule {
  id: string;
  label: string;
  percent: number;
}

export interface PaymentSettings {
  gateways: PaymentGateway[];
  wallets: WalletIntegration[];
  payoutRules: PayoutRule[];
  payoutDescription: string;
  safetyLock: string;
  latency: { points: number[]; averageLabel: string; uptimeLabel: string };
}

export interface Carrier {
  id: string;
  initials: string;
  name: string;
  badge: string;
  description: string;
  enabled: boolean;
  facts: GatewayFact[];
  footerNote?: string;
  actionLabel?: string;
}

export interface DispatchRule {
  id: string;
  title: string;
  tag: string;
  description: string;
}

export interface ShippingSettings {
  carriers: Carrier[];
  dispatchRules: DispatchRule[];
}

export interface TaxNexus {
  id: string;
  jurisdiction: string;
  status: string;
  rate: string;
  filing: string;
}

export interface TaxProfile {
  companyName: string;
  taxId: string;
  autoInvoicing: boolean;
}

export interface TaxSettings {
  nexus: TaxNexus[];
  profile: TaxProfile;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  roleLabel: string;
  twoFactor: string;
  lastSeenLabel: string;
}

export interface WebhookEndpoint {
  id: string;
  method: string;
  url: string;
  deliverabilityLabel: string;
  triggers: string[];
  signature: string;
}

export interface ApiToken {
  id: string;
  name: string;
  maskedValue: string;
}

export interface RateLimitGauge {
  id: string;
  label: string;
  usageLabel: string;
  percent: number;
  note: string;
}

export interface DeveloperSettings {
  webhooks: WebhookEndpoint[];
  tokens: ApiToken[];
  rateLimits: RateLimitGauge[];
}

/** Draft patch sent by "Save & Deploy Changes". */
export interface SettingsPatch {
  gateways?: Record<string, { enabled?: boolean; liveMode?: boolean }>;
  wallets?: Record<string, { enabled: boolean }>;
  carriers?: Record<string, { enabled: boolean }>;
  taxProfile?: Partial<TaxProfile>;
}

export interface InviteMemberRequest {
  email: string;
  roleCode: string;
}

export interface RegisterWebhookRequest {
  url: string;
  triggers: string[];
}

export interface NexusRequest {
  jurisdiction: string;
}

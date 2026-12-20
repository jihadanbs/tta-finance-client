export type UserRole = "ob" | "custodian" | "hrd" | "finance" | "admin";

export type Permission =
  | "allocation:view_own"
  | "allocation:view_all"
  | "allocation:create_direct_topup"
  | "allocation:create_advance"
  | "allocation:create_reimbursement"
  | "allocation:revise"
  | "allocation:request_revision"
  | "allocation:approve_standard"
  | "allocation:approve_hrd"
  | "allocation:escalate_hrd"
  | "allocation:acknowledge_hrd"
  | "allocation:disburse"
  | "allocation:handover_cash"
  | "transaction:create"
  | "transaction:update"
  | "transaction:verify"
  | "receipt:upload_purchase"
  | "receipt:upload_transfer_proof"
  | "receipt:upload_damage_photo"
  | "user:directory"
  | "user:manage";

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  permissions: Permission[];
  created_at: string;
}

export interface AuthTokensResponse {
  token_type: "Bearer";
  access_token: string;
  expires_in: number;
  refresh_token: string;
  user: UserProfile;
}

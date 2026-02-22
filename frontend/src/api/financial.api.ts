import { apiClient } from "./client";
import type { 
  FinancialEntry, 
  Invoice,
  TDSEntry,
  ApiResponse, 
  PaginatedResponse 
} from "@/types";

export interface CreateInvoiceRequest {
  projectId: string;
  invoiceNumber: string;
  partyName: string;
  partyGstin?: string;
  supplyType: "intra_state" | "inter_state";
  lineItems: Array<{
    description: string;
    hsnCode: string;
    quantity: number;
    unit: string;
    rate: number;
    gstRate: number;
  }>;
  isRcm: boolean;
  dueDate?: string;
}

export interface CreateTDSEntryRequest {
  projectId: string;
  section: string;
  payeeName: string;
  payeePan?: string;
  payeeType: "individual" | "company" | "firm" | "other";
  amount: number;
  tdsRate: number;
  date: string;
  quarter: number;
  fy: string;
}

export interface LedgerFilters {
  category?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  perPage?: number;
}

export interface GSTR3BSummary {
  outwardSupplies: {
    taxableValue: number;
    igst: number;
    cgst: number;
    sgst: number;
  };
  inwardSupplies: {
    taxableValue: number;
    igst: number;
    cgst: number;
    sgst: number;
  };
  itcClaimed: {
    igst: number;
    cgst: number;
    sgst: number;
  };
  taxPayable: {
    igst: number;
    cgst: number;
    sgst: number;
  };
}

export interface TaxExposure {
  totalProjectCost: number;
  gstEmbedded: {
    rate: number;
    amount: number;
  };
  inputTaxCredit: {
    eligible: number;
    claimed: number;
    pending: number;
  };
  netGstExposure: number;
}

export const financialApi = {
  /**
   * Get ledger entries for a project
   */
  getLedger: async (projectId: string, filters?: LedgerFilters): Promise<ApiResponse<PaginatedResponse<FinancialEntry>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FinancialEntry>>>(
      `/financial/projects/${projectId}/ledger`,
      { params: filters }
    );
    return response.data;
  },

  /**
   * Add ledger entry
   */
  addLedgerEntry: async (data: Omit<FinancialEntry, "id" | "createdAt">): Promise<ApiResponse<FinancialEntry>> => {
    const response = await apiClient.post<ApiResponse<FinancialEntry>>("/financial/ledger", data);
    return response.data;
  },

  /**
   * Create GST invoice
   */
  createInvoice: async (data: CreateInvoiceRequest): Promise<ApiResponse<Invoice>> => {
    const response = await apiClient.post<ApiResponse<Invoice>>("/financial/invoices", data);
    return response.data;
  },

  /**
   * Get invoices for a project
   */
  getInvoices: async (projectId: string): Promise<ApiResponse<PaginatedResponse<Invoice>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Invoice>>>(
      `/financial/projects/${projectId}/invoices`
    );
    return response.data;
  },

  /**
   * Get invoice by ID
   */
  getInvoice: async (invoiceId: string): Promise<ApiResponse<Invoice>> => {
    const response = await apiClient.get<ApiResponse<Invoice>>(`/financial/invoices/${invoiceId}`);
    return response.data;
  },

  /**
   * Create TDS entry
   */
  createTDSEntry: async (data: CreateTDSEntryRequest): Promise<ApiResponse<TDSEntry>> => {
    const response = await apiClient.post<ApiResponse<TDSEntry>>("/financial/tds-entries", data);
    return response.data;
  },

  /**
   * Get TDS entries for a project
   */
  getTDSEntries: async (projectId: string, quarter?: number, fy?: string): Promise<ApiResponse<PaginatedResponse<TDSEntry>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<TDSEntry>>>(
      `/financial/projects/${projectId}/tds-entries`,
      { params: { quarter, fy } }
    );
    return response.data;
  },

  /**
   * Get TDS quarterly summary
   */
  getTDSQuarterlySummary: async (projectId: string, fy: string): Promise<ApiResponse<Array<{
    quarter: number;
    totalAmount: number;
    totalTDS: number;
    sectionBreakdown: Record<string, { amount: number; tds: number }>;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      quarter: number;
      totalAmount: number;
      totalTDS: number;
      sectionBreakdown: Record<string, { amount: number; tds: number }>;
    }>>>(`/financial/projects/${projectId}/tds-summary`, { params: { fy } });
    return response.data;
  },

  /**
   * Get GSTR-3B summary
   */
  getGSTR3BSummary: async (projectId: string, returnPeriod: string): Promise<ApiResponse<GSTR3BSummary>> => {
    const response = await apiClient.get<ApiResponse<GSTR3BSummary>>(
      `/financial/projects/${projectId}/gstr3b-summary`,
      { params: { return_period: returnPeriod } }
    );
    return response.data;
  },

  /**
   * Get tax exposure analysis
   */
  getTaxExposure: async (projectId: string): Promise<ApiResponse<TaxExposure>> => {
    const response = await apiClient.get<ApiResponse<TaxExposure>>(
      `/financial/projects/${projectId}/tax-exposure`
    );
    return response.data;
  },

  /**
   * Get HSN code suggestions
   */
  getHSNSuggestions: async (query: string): Promise<ApiResponse<Array<{
    hsnCode: string;
    description: string;
    gstRate: number;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      hsnCode: string;
      description: string;
      gstRate: number;
    }>>>("/financial/hsn-suggestions", { params: { q: query } });
    return response.data;
  },

  /**
   * Get TDS rates for section
   */
  getTDSRates: async (): Promise<ApiResponse<Array<{
    section: string;
    description: string;
    individualRate: number;
    companyRate: number;
    threshold: number;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      section: string;
      description: string;
      individualRate: number;
      companyRate: number;
      threshold: number;
    }>>>("/financial/tds-rates");
    return response.data;
  },
};

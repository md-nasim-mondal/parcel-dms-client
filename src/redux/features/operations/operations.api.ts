import { baseApi } from "@/redux/api/baseApi";
import type { IResponse } from "@/types";

export interface IPickupSlot {
  _id: string;
  date: string;
  window: string;
  zone: string;
  capacity: number;
  bookedCount: number;
  isActive: boolean;
}

export interface IOperationsConfig {
  baseFee: number;
  volumetricDivisor: number;
  fragileSurcharge: number;
  handleWithCareSurcharge: number;
  defaultSlotCapacity: number;
  maxDeliveryAttempts: number;
  serviceZones: string[];
  emailNotificationsEnabled: boolean;
  inAppNotificationsEnabled: boolean;
}

export interface IFeeEstimate {
  baseFee: number;
  weightCharge: number;
  typeSurcharge: number;
  shippingSurcharge: number;
  handlingSurcharge: number;
  quantityMultiplier: number;
  billableWeight: number;
  subtotal: number;
  discount: number;
  totalFee: number;
  couponValid: boolean;
  couponMessage: string;
}

export interface INotificationItem {
  _id: string;
  parcel?: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface IDeliveryMessage {
  _id: string;
  parcel: string;
  sender: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface IOperationsReportSummary {
  totalParcels?: number;
  pendingPickups?: number;
  inTransitParcels?: number;
  deliveredParcels?: number;
  failedDeliveries?: number;
  returnedParcels?: number;
  avgDeliveryHours?: number;
}

export interface IOperationsReportData {
  days?: number;
  summary?: IOperationsReportSummary;
  dailyTrends?: Array<{
    date: string;
    booked: number;
    delivered: number;
    revenue: number;
  }>;
  courierWorkload?: Array<{
    _id: string;
    name: string;
    email: string;
    isActive: string;
    activeTaskCount: number;
  }>;
}

export interface ICourierTaskItem {
  _id: string;
  trackingId: string;
  currentStatus: string;
  deliveryAddress?: string;
  pickupAddress?: string;
  zone?: string;
  otpChallengeActive?: boolean;
  fee?: number;
  weight?: number;
  sender?: { name?: string; phone?: string };
  receiver?: { name?: string; phone?: string };
  receiverInfo?: { name?: string; phone?: string };
  pickupSlot?: { date?: string; window?: string };
  deliveryOtp?: { required?: boolean; verifiedAt?: string };
  updatedAt?: string;
}

export const operationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPickupSlots: builder.query<
      IResponse<IPickupSlot[]>,
      { date?: string; zone?: string } | void
    >({
      query: (params) => ({
        url: "/operations/pickup-slots",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["SLOTS"],
    }),
    getAllPickupSlots: builder.query<IResponse<IPickupSlot[]>, void>({
      query: () => ({
        url: "/operations/pickup-slots/all",
        method: "GET",
      }),
      providesTags: ["SLOTS"],
    }),
    createPickupSlot: builder.mutation<
      IResponse<IPickupSlot>,
      { date: string; window: string; zone: string; capacity: number }
    >({
      query: (data) => ({
        url: "/operations/pickup-slots",
        method: "POST",
        data,
      }),
      invalidatesTags: ["SLOTS"],
    }),
    updatePickupSlot: builder.mutation<
      IResponse<IPickupSlot>,
      { id: string; isActive?: boolean; capacity?: number }
    >({
      query: ({ id, ...data }) => ({
        url: `/operations/pickup-slots/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["SLOTS"],
    }),
    getOperationsConfig: builder.query<IResponse<IOperationsConfig>, void>({
      query: () => ({
        url: "/operations/config",
        method: "GET",
      }),
      providesTags: ["CONFIG"],
    }),
    updateOperationsConfig: builder.mutation<
      IResponse<IOperationsConfig>,
      Partial<IOperationsConfig>
    >({
      query: (data) => ({
        url: "/operations/config",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["CONFIG"],
    }),
    estimateParcelFee: builder.mutation<
      IResponse<IFeeEstimate>,
      Record<string, unknown>
    >({
      query: (data) => ({
        url: "/parcels/estimate-fee",
        method: "POST",
        data,
      }),
    }),
    assignPickupPersonnel: builder.mutation<
      unknown,
      { id: string; pickupPersonnelId: string }
    >({
      query: ({ id, pickupPersonnelId }) => ({
        url: `/parcels/assign-pickup/${id}`,
        method: "PATCH",
        data: { pickupPersonnelId },
      }),
      invalidatesTags: ["PARCELS", "COURIER_TASKS"],
    }),
    initiateReturn: builder.mutation<
      unknown,
      { id: string; reason: string; courierId?: string; markReturned?: boolean }
    >({
      query: ({ id, ...data }) => ({
        url: `/parcels/initiate-return/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["PARCELS", "COURIER_TASKS"],
    }),
    getOperationsReports: builder.query<IResponse<IOperationsReportData>, number | void>({
      query: (days = 30) => ({
        url: `/stats/reports?days=${days}`,
        method: "GET",
      }),
      providesTags: ["STATS", "PARCELS"],
    }),
    // Notifications
    getMyNotifications: builder.query<IResponse<INotificationItem[]>, void>({
      query: () => ({
        url: "/notifications/me",
        method: "GET",
      }),
      providesTags: ["NOTIFICATIONS"],
    }),
    markAllNotificationsRead: builder.mutation<unknown, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["NOTIFICATIONS"],
    }),
    // Messages
    getParcelMessages: builder.query<IResponse<IDeliveryMessage[]>, string>({
      query: (parcelId) => ({
        url: `/messages/${parcelId}`,
        method: "GET",
      }),
      providesTags: ["MESSAGES"],
    }),
    sendParcelMessage: builder.mutation<
      IResponse<IDeliveryMessage>,
      { parcelId: string; message: string }
    >({
      query: ({ parcelId, message }) => ({
        url: `/messages/${parcelId}`,
        method: "POST",
        data: { message },
      }),
      invalidatesTags: ["MESSAGES"],
    }),
    // Delivery Personnel
    getCourierTasks: builder.query<IResponse<ICourierTaskItem[]>, void>({
      query: () => ({
        url: "/delivery/tasks",
        method: "GET",
      }),
      providesTags: ["COURIER_TASKS"],
    }),
    getCourierHistory: builder.query<IResponse<ICourierTaskItem[]>, void>({
      query: () => ({
        url: "/delivery/history",
        method: "GET",
      }),
      providesTags: ["COURIER_TASKS"],
    }),
    acceptCourierTask: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/delivery/tasks/${id}/accept`,
        method: "PATCH",
      }),
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    rejectCourierTask: builder.mutation<
      unknown,
      { id: string; reason?: string }
    >({
      query: ({ id, reason }) => ({
        url: `/delivery/tasks/${id}/reject`,
        method: "PATCH",
        data: { reason },
      }),
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    confirmCourierPickup: builder.mutation<
      unknown,
      { id: string; location?: string; note?: string }
    >({
      query: ({ id, ...data }) => ({
        url: `/delivery/tasks/${id}/pickup-confirm`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    updateCourierProgress: builder.mutation<
      unknown,
      { id: string; status: string; location?: string; note?: string }
    >({
      query: ({ id, ...data }) => ({
        url: `/delivery/tasks/${id}/progress`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    initiateDeliveryOtp: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/delivery/tasks/${id}/initiate-otp`,
        method: "POST",
      }),
      invalidatesTags: ["COURIER_TASKS"],
    }),
    completeCourierDelivery: builder.mutation<
      unknown,
      {
        id: string;
        otp?: string;
        signatureText?: string;
        note?: string;
        photoFile?: File | null;
      }
    >({
      query: ({ id, photoFile, otp, signatureText, note }) => {
        if (photoFile) {
          const formData = new FormData();
          formData.append("photo", photoFile);
          if (otp) formData.append("otp", otp);
          if (signatureText) formData.append("signatureText", signatureText);
          if (note) formData.append("note", note);
          return {
            url: `/delivery/tasks/${id}/complete`,
            method: "POST",
            data: formData,
            headers: { "Content-Type": "multipart/form-data" },
          };
        }
        return {
          url: `/delivery/tasks/${id}/complete`,
          method: "POST",
          data: { otp, signatureText, note },
        };
      },
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    failCourierDelivery: builder.mutation<
      unknown,
      { id: string; reason: string; note?: string }
    >({
      query: ({ id, ...data }) => ({
        url: `/delivery/tasks/${id}/fail`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["COURIER_TASKS", "PARCELS"],
    }),
    // Branches / Hubs
    getBranches: builder.query<
      IResponse<
        Array<{
          _id: string;
          name: string;
          code: string;
          zone: string;
          address: string;
          phone?: string;
          isActive: boolean;
        }>
      >,
      boolean | void
    >({
      query: (all = false) => ({
        url: `/branches${all ? "?all=true" : ""}`,
        method: "GET",
      }),
      providesTags: ["PARCELS"],
    }),
    createBranch: builder.mutation<
      unknown,
      { name: string; code: string; zone: string; address: string; phone?: string }
    >({
      query: (data) => ({
        url: "/branches",
        method: "POST",
        data,
      }),
      invalidatesTags: ["PARCELS"],
    }),
    toggleBranchActive: builder.mutation<
      unknown,
      { id: string; isActive: boolean }
    >({
      query: ({ id, isActive }) => ({
        url: `/branches/${id}`,
        method: "PATCH",
        data: { isActive },
      }),
      invalidatesTags: ["PARCELS"],
    }),
  }),
});

export const {
  useGetPickupSlotsQuery,
  useGetAllPickupSlotsQuery,
  useCreatePickupSlotMutation,
  useUpdatePickupSlotMutation,
  useGetOperationsConfigQuery,
  useUpdateOperationsConfigMutation,
  useEstimateParcelFeeMutation,
  useAssignPickupPersonnelMutation,
  useInitiateReturnMutation,
  useGetOperationsReportsQuery,
  useGetMyNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useGetParcelMessagesQuery,
  useSendParcelMessageMutation,
  useGetCourierTasksQuery,
  useGetCourierHistoryQuery,
  useAcceptCourierTaskMutation,
  useRejectCourierTaskMutation,
  useConfirmCourierPickupMutation,
  useUpdateCourierProgressMutation,
  useInitiateDeliveryOtpMutation,
  useCompleteCourierDeliveryMutation,
  useFailCourierDeliveryMutation,
  useGetBranchesQuery,
  useCreateBranchMutation,
  useToggleBranchActiveMutation,
} = operationsApi;

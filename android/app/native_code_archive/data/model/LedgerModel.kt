package in.smartkaam.data.model

import com.google.firebase.firestore.DocumentId
import java.io.Serializable

enum class AttendanceStatus {
    PRESENT,
    HALF_DAY,
    ABSENT,
    OVERTIME
}

enum class PaymentMode {
    CASH,
    DIRECT_UPI,
    BANK_TRANSFER
}

data class AttendanceRecord(
    @DocumentId val id: String = "",
    val agreementId: String = "",
    val workerId: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val date: String = "", // YYYY-MM-DD
    val status: AttendanceStatus = AttendanceStatus.PRESENT,
    val overtimeHours: Int = 0,
    val dailyRate: Double = 0.0,
    val overtimeRate: Double = 0.0,
    val calculatedDailyWage: Double = 0.0,
    val notes: String = "",
    val createdAt: String = ""
) : Serializable

data class AdvancePaymentRecord(
    @DocumentId val id: String = "",
    val agreementId: String = "",
    val customerId: String = "",
    val workerId: String = "",
    val workerName: String = "",
    val amount: Double = 0.0,
    val paymentDate: String = "", // YYYY-MM-DD
    val paymentMode: PaymentMode = PaymentMode.CASH,
    val referenceNumber: String = "",
    val notes: String = "",
    val createdAt: String = ""
) : Serializable

data class WorkerLedgerSummary(
    val workerId: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val dailyRate: Double = 0.0,
    val overtimeRate: Double = 0.0,
    val presentDays: Int = 0,
    val halfDays: Int = 0,
    val absentDays: Int = 0,
    val totalWorkDays: Double = 0.0, // presentDays + (0.5 * halfDays)
    val overtimeHours: Int = 0,
    val totalWagesEarned: Double = 0.0,
    val totalAdvancePaid: Double = 0.0,
    val netBalancePayable: Double = 0.0
) : Serializable

data class DirectPaymentReceipt(
    @DocumentId val id: String = "",
    val receiptNumber: String = "", // e.g. "SK-RCP-2026-001"
    val agreementId: String = "",
    val customerId: String = "",
    val customerName: String = "",
    val workerId: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val amount: Double = 0.0,
    val paymentMode: PaymentMode = PaymentMode.DIRECT_UPI,
    val transactionReference: String = "",
    val purpose: String = "",
    val receiptDate: String = "",
    val createdAt: String = ""
) : Serializable

data class FinancialExpenseSummary(
    val totalLabourPaid: Double = 0.0,
    val totalAdvancePaid: Double = 0.0,
    val totalMaterialPaid: Double = 0.0,
    val totalEquipmentPaid: Double = 0.0,
    val grandTotalSpent: Double = 0.0
) : Serializable


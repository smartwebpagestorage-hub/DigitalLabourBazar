package in.smartkaam.data.model

import com.google.firebase.firestore.DocumentId
import java.io.Serializable

enum class UserAccountStatus {
    ACTIVE,
    VERIFIED,
    SUSPENDED,
    BANNED
}

enum class VerificationDocumentType {
    AADHAAR,
    VOTER_ID,
    DRIVING_LICENSE,
    TRADE_CERTIFICATE,
    PAN
}

enum class VerificationStatus {
    PENDING,
    APPROVED,
    REJECTED
}

data class VerificationRequest(
    @DocumentId val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val role: String = "",
    val city: String = "Faridabad",
    val sector: String = "Sector 15",
    val documentType: VerificationDocumentType = VerificationDocumentType.AADHAAR,
    val documentNumber: String = "",
    val documentPhotoUrl: String = "",
    val selfPhotoUrl: String = "",
    val status: VerificationStatus = VerificationStatus.PENDING,
    val rejectionReason: String = "",
    val verifiedAt: String = "",
    val verifiedBy: String = "",
    val createdAt: String = ""
) : Serializable

enum class DisputeCategory {
    WORK_QUALITY,
    PAYMENT_DISAGREEMENT,
    ABANDONED_WORK,
    RATE_TAMPERING,
    BEHAVIOR
}

enum class DisputeStatus {
    OPEN,
    UNDER_REVIEW,
    RESOLVED,
    DISMISSED
}

data class DisputeTicket(
    @DocumentId val id: String = "",
    val ticketNumber: String = "",
    val agreementId: String = "",
    val complainantId: String = "",
    val complainantName: String = "",
    val complainantRole: String = "",
    val respondentId: String = "",
    val respondentName: String = "",
    val respondentRole: String = "",
    val category: DisputeCategory = DisputeCategory.WORK_QUALITY,
    val description: String = "",
    val status: DisputeStatus = DisputeStatus.OPEN,
    val resolutionNotes: String = "",
    val resolvedAt: String = "",
    val createdAt: String = ""
) : Serializable

enum class FraudSeverity {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL
}

enum class FraudAlertType {
    RATE_TAMPERING,
    DUPLICATE_ACCOUNT,
    HIGH_DISPUTE_RATE,
    SUSPICIOUS_ACTIVITY
}

data class FraudAlert(
    @DocumentId val id: String = "",
    val alertType: FraudAlertType = FraudAlertType.RATE_TAMPERING,
    val severity: FraudSeverity = FraudSeverity.HIGH,
    val targetUserId: String = "",
    val targetUserName: String = "",
    val targetRole: String = "",
    val details: String = "",
    val isDismissed: Boolean = false,
    val createdAt: String = ""
) : Serializable

data class AdminDashboardMetrics(
    val totalUsers: Int = 1420,
    val totalWorkers: Int = 860,
    val totalContractors: Int = 145,
    val totalCustomers: Int = 415,
    val pendingVerifications: Int = 2,
    val openDisputes: Int = 2,
    val activeFraudAlerts: Int = 2,
    val activeCities: Int = 4
) : Serializable


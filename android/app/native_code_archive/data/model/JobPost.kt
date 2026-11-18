package in.smartkaam.data.model

import com.google.firebase.firestore.PropertyName

enum class BudgetTypeEnum {
    DAILY,
    HOURLY,
    SQFT,
    PIECE,
    FIXED
}

enum class ApplicationStatusEnum {
    PENDING,
    ACCEPTED,
    REJECTED
}

enum class QuotationStatusEnum {
    PENDING,
    ACCEPTED,
    REJECTED,
    REVISION_REQUESTED
}

data class JobPost(
    val id: String = "",
    val customerId: String = "",
    val customerName: String = "",
    val title: String = "",
    val description: String = "",
    val primaryRole: String = "MASON",
    val categoryId: String = "masonry",
    val skillsRequired: List<String> = emptyList(),
    val sector: String = "Sector 15",
    val city: String = "Faridabad",
    val budgetType: BudgetTypeEnum = BudgetTypeEnum.DAILY,
    val budgetAmount: Double = 0.0,
    val durationDays: Int = 1,
    val workersNeeded: Int = 1,
    val expectedStartDate: String = "",
    val status: String = "OPEN",
    val applicationsCount: Int = 0,
    val createdAt: String = "",
    val updatedAt: String = ""
)

data class JobApplication(
    val id: String = "",
    val jobId: String = "",
    val workerId: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val workerRating: Double = 5.0,
    val proposedRate: Double = 0.0,
    val rateUnit: String = "PER_DAY",
    val estimatedDays: Int = 1,
    val coverNote: String = "",
    val status: ApplicationStatusEnum = ApplicationStatusEnum.PENDING,
    val appliedAt: String = ""
)

data class Quotation(
    val id: String = "",
    val quotationNumber: String = "",
    val jobId: String = "",
    val customerId: String = "",
    val workerId: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val workerRating: Double = 5.0,
    val workerExperienceYears: Int = 5,
    val workerDistanceKm: Double = 1.0,
    val workDescription: String = "",
    val skills: List<String> = emptyList(),
    val labourCharges: Double = 0.0,
    val materialCharges: Double = 0.0,
    val additionalCharges: Double = 0.0,
    val totalAmount: Double = 0.0,
    val estimatedDurationDays: Int = 1,
    val validityDate: String = "",
    val termsAndConditions: List<String> = emptyList(),
    val status: QuotationStatusEnum = QuotationStatusEnum.PENDING,
    val createdAt: String = ""
)

data class EstimateItemModel(
    val id: String = "",
    val skillNameEn: String = "",
    val skillNameHi: String = "",
    val calculationType: String = "DAILY",
    val unit: String = "PER_DAY",
    val rate: Double = 0.0,
    val workersCount: Int = 1,
    val durationOrQuantity: Double = 1.0,
    val subtotal: Double = 0.0
)

data class CostEstimateModel(
    val id: String = "",
    val title: String = "",
    val customerId: String = "",
    val items: List<EstimateItemModel> = emptyList(),
    val totalLabourCost: Double = 0.0,
    val estimatedDurationDays: Int = 1,
    val isNonBinding: Boolean = true,
    val disclaimer: String = "Estimate is indicative and non-binding."
)


package in.smartkaam.data.model

import com.google.firebase.firestore.DocumentId
import java.io.Serializable

enum class MonetizationMode {
    FREE_LAUNCH_MODE,
    MONETIZATION_ACTIVE
}

enum class SubscriptionTier {
    FREE,
    SILVER,
    GOLD,
    PLATINUM
}

enum class TargetAudience {
    WORKER,
    CONTRACTOR,
    SUPPLIER,
    ALL
}

enum class BillingCycle {
    MONTHLY,
    YEARLY
}

data class SubscriptionPlan(
    val id: String = "",
    val tier: SubscriptionTier = SubscriptionTier.FREE,
    val name: String = "",
    val nameHi: String = "",
    val targetRole: TargetAudience = TargetAudience.WORKER,
    val priceMonthly: Double = 0.0,
    val priceYearly: Double = 0.0,
    val bidsPerMonth: Int = 5,
    val features: List<String> = emptyList(),
    val featuresHi: List<String> = emptyList(),
    val badge: String = "",
    val isPopular: Boolean = false
) : Serializable

data class UserSubscription(
    @DocumentId val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val userRole: String = "",
    val planId: String = "",
    val tier: SubscriptionTier = SubscriptionTier.FREE,
    val billingCycle: BillingCycle = BillingCycle.MONTHLY,
    val startDate: String = "",
    val endDate: String = "",
    val status: String = "ACTIVE",
    val amountPaid: Double = 0.0,
    val gstPaid: Double = 0.0,
    val paymentMode: String = "FREE_LAUNCH",
    val transactionRef: String = "",
    val createdAt: String = ""
) : Serializable

data class FeaturedListing(
    @DocumentId val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val role: String = "",
    val sector: String = "",
    val city: String = "Faridabad",
    val startDate: String = "",
    val endDate: String = "",
    val durationDays: Int = 15,
    val costPerDay: Double = 19.0,
    val totalCost: Double = 285.0,
    val status: String = "ACTIVE",
    val boostRank: Double = 2.5,
    val createdAt: String = ""
) : Serializable

data class FinancialRecord(
    @DocumentId val id: String = "",
    val type: String = "REVENUE", // REVENUE or EXPENSE
    val sourceOrCategory: String = "",
    val description: String = "",
    val amount: Double = 0.0,
    val gstRate: Double = 18.0,
    val gstAmount: Double = 0.0,
    val netAmount: Double = 0.0,
    val date: String = "",
    val paymentRef: String = "",
    val createdAt: String = ""
) : Serializable

data class MonetizationSettings(
    val mode: MonetizationMode = MonetizationMode.FREE_LAUNCH_MODE,
    val freeBidsPerMonth: Int = 50,
    val commissionPercentage: Double = 0.0,
    val featuredListingRatePerDay: Double = 19.0,
    val verificationBadgeFee: Double = 299.0,
    val gstPercentage: Double = 18.0,
    val launchCity: String = "Faridabad",
    val updatedAt: String = ""
) : Serializable

data class OwnerFinancialSummary(
    val totalGrossRevenue: Double = 0.0,
    val totalGstCollected: Double = 0.0,
    val totalNetRevenue: Double = 0.0,
    val totalExpenses: Double = 0.0,
    val netProfit: Double = 0.0,
    val activeSubscriptionsCount: Int = 0,
    val activeFeaturedListingsCount: Int = 0
) : Serializable


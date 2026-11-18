package `in`.smartkaam.data.model

data class WorkerSkillRate(
    val id: String = "",
    val skillNameEn: String = "",
    val skillNameHi: String = "",
    val categoryId: String = "",
    val rateUnit: String = "PER_DAY",
    val standardRate: Double = 0.0,
    val minimumRate: Double = 0.0,
    val isNegotiable: Boolean = true,
    val rateOnRequest: Boolean = false,
    val experienceYears: Int = 0,
    val isAvailable: Boolean = true
)

data class DynamicSkill(
    val id: String = "",
    val categoryId: String = "",
    val nameEn: String = "",
    val nameHi: String = "",
    val defaultUnit: String = "PER_DAY",
    val suggestedRateMin: Double = 0.0,
    val suggestedRateMax: Double = 0.0,
    val isActive: Boolean = true
)

data class DynamicCategory(
    val id: String = "",
    val nameEn: String = "",
    val nameHi: String = "",
    val icon: String = "Hammer",
    val isActive: Boolean = true,
    val skills: List<DynamicSkill> = emptyList()
)

data class WorkerSearchResult(
    val id: String = "",
    val fullName: String = "",
    val primaryRole: String = "MASON",
    val roleNameEn: String = "",
    val roleNameHi: String = "",
    val sector: String = "Sector 15",
    val city: String = "Faridabad",
    val distanceKm: Double = 1.5,
    val ratingAverage: Double = 4.8,
    val completedJobsCount: Int = 100,
    val primaryRate: String = "₹900/day",
    val isAvailable: Boolean = true,
    val skillRates: List<WorkerSkillRate> = emptyList()
)


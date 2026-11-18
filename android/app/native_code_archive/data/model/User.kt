package `in`.smartkaam.data.model

data class UserLocation(
    val state: String = "Haryana",
    val district: String = "Faridabad",
    val city: String = "Faridabad",
    val sector: String = "Sector 15",
    val locality: String = "",
    val pinCode: String = "121007",
    val geohash: String = "",
    val latitude: Double = 28.4089,
    val longitude: Double = 77.3178,
    val addressConfidential: Boolean = true
)

data class UserVerification(
    val isPhoneVerified: Boolean = false,
    val isEmailVerified: Boolean = false,
    val isIdentityVerified: Boolean = false,
    val isSkillVerified: Boolean = false,
    val badgeType: String = "NONE" // NONE, BRONZE, SILVER, GOLD
)

data class UserProfile(
    val id: String = "",
    val fullName: String = "",
    val mobileNumber: String = "",
    val email: String? = null,
    val photoURL: String? = null,
    val userType: String = "WORKER", // WORKER, CUSTOMER, CONTRACTOR, etc.
    val primaryRole: String = "MASON",
    val secondaryRoles: List<String> = emptyList(),
    val activeMode: String = "WORKER", // WORKER or CUSTOMER
    val isWorker: Boolean = true,
    val isCustomer: Boolean = true,
    val location: UserLocation = UserLocation(),
    val verification: UserVerification = UserVerification(),
    val preferredLanguage: String = "hi",
    val bio: String = "",
    val experienceYears: Int = 0,
    val skillsList: List<String> = emptyList(),
    val serviceRadiusKm: Int = 15,
    val ratingAverage: Double = 4.8,
    val ratingCount: Int = 0,
    val completedJobsCount: Int = 0
)


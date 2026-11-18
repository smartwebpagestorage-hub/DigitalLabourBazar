package in.smartkaam.data.model

data class ChatMessageModel(
    val id: String = "",
    val conversationId: String = "",
    val senderId: String = "",
    val senderName: String = "",
    val text: String = "",
    val isMe: Boolean = false,
    val timestamp: String = "",
    val status: String = "READ"
)

data class ChatConversationModel(
    val id: String = "",
    val contactName: String = "",
    val contactRole: String = "",
    val contactPhone: String = "",
    val lastMessage: String = "",
    val timestamp: String = "",
    val unreadCount: Int = 0
)

data class MilestoneModel(
    val id: String = "",
    val stageNumber: Int = 1,
    val title: String = "",
    val description: String = "",
    val targetDays: Int = 3,
    val amount: Double = 0.0,
    val status: String = "PENDING",
    val isDirectPaid: Boolean = false
)

data class WorkAgreementModel(
    val id: String = "",
    val agreementNumber: String = "",
    val customerName: String = "",
    val customerPhone: String = "",
    val workerName: String = "",
    val workerRole: String = "",
    val workerPhone: String = "",
    val siteAddress: String = "",
    val workDescription: String = "",
    val startDate: String = "",
    val completionDate: String = "",
    val workingHours: String = "",
    val totalAmount: Double = 0.0,
    val milestones: List<MilestoneModel> = emptyList(),
    val status: String = "PENDING_SIGNATURE",
    val customerSigned: Boolean = false,
    val workerSigned: Boolean = false
)


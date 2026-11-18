package in.smartkaam.ui.admin

import android.os.Bundle
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.DisputeCategory
import in.smartkaam.data.model.DisputeStatus
import in.smartkaam.data.model.DisputeTicket
import in.smartkaam.data.model.VerificationDocumentType
import in.smartkaam.data.model.VerificationRequest
import in.smartkaam.data.model.VerificationStatus

class SuperAdminActivity : AppCompatActivity() {

    private lateinit var tvPendingKycCount: TextView
    private lateinit var tvOpenDisputesCount: TextView
    private lateinit var rvAdminVerifications: RecyclerView
    private lateinit var rvAdminDisputes: RecyclerView

    private val demoVerifications = mutableListOf(
        VerificationRequest(
            id = "ver_01",
            userId = "wkr_rajesh_mason",
            userName = "Rajesh Mistri (राजेश)",
            role = "Senior Mason / राज मिस्त्री",
            city = "Faridabad",
            sector = "Sector 15",
            documentType = VerificationDocumentType.AADHAAR,
            documentNumber = "XXXX-XXXX-4812",
            status = VerificationStatus.PENDING
        ),
        VerificationRequest(
            id = "ver_02",
            userId = "wkr_vikram_carpenter",
            userName = "Vikram Singh (विक्रम)",
            role = "Shuttering Carpenter / बढ़ई",
            city = "Faridabad",
            sector = "Ballabgarh",
            documentType = VerificationDocumentType.TRADE_CERTIFICATE,
            documentNumber = "ITI-HR-2018-9921",
            status = VerificationStatus.PENDING
        )
    )

    private val demoDisputes = mutableListOf(
        DisputeTicket(
            id = "disp_01",
            ticketNumber = "SK-DIS-2026-001",
            complainantName = "Amit Gupta (अमित गुप्ता)",
            complainantRole = "Customer",
            respondentName = "Ramesh Painter",
            respondentRole = "Painter",
            category = DisputeCategory.WORK_QUALITY,
            description = "Uneven paint coat in porch area (Sector 14). Surface needs sand-plaster rubdown.",
            status = DisputeStatus.UNDER_REVIEW
        )
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_admin_dashboard)

        tvPendingKycCount = findViewById(R.id.tvPendingKycCount)
        tvOpenDisputesCount = findViewById(R.id.tvOpenDisputesCount)
        rvAdminVerifications = findViewById(R.id.rvAdminVerifications)
        rvAdminDisputes = findViewById(R.id.rvAdminDisputes)

        // Setup Verifications List
        rvAdminVerifications.layoutManager = LinearLayoutManager(this)
        rvAdminVerifications.adapter = AdminVerificationAdapter(
            requests = demoVerifications,
            onApprove = { req ->
                Toast.makeText(this, "${req.userName} Approved! Verified Blue Tick granted.", Toast.LENGTH_LONG).show()
            },
            onReject = { req ->
                Toast.makeText(this, "${req.userName} KYC Rejected. Notice sent to worker.", Toast.LENGTH_LONG).show()
            }
        )

        // Setup Disputes List
        rvAdminDisputes.layoutManager = LinearLayoutManager(this)
        rvAdminDisputes.adapter = AdminDisputeAdapter(
            disputes = demoDisputes,
            onResolveClicked = { dispute ->
                AlertDialog.Builder(this)
                    .setTitle("Mediate Dispute: ${dispute.ticketNumber}")
                    .setMessage("Customer: ${dispute.complainantName}\nWorker: ${dispute.respondentName}\nIssue: ${dispute.description}")
                    .setPositiveButton("Mark Resolved") { dialog, _ ->
                        dialog.dismiss()
                        Toast.makeText(this, "Dispute ${dispute.ticketNumber} marked as Resolved!", Toast.LENGTH_SHORT).show()
                    }
                    .setNegativeButton("Cancel") { dialog, _ -> dialog.dismiss() }
                    .show()
            }
        )
    }
}


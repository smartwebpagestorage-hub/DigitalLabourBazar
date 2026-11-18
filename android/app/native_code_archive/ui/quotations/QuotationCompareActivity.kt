package in.smartkaam.ui.quotations

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.Quotation
import in.smartkaam.data.model.QuotationStatusEnum

class QuotationCompareActivity : AppCompatActivity() {

    private lateinit var rvQuotationList: RecyclerView
    private lateinit var quotationAdapter: QuotationAdapter
    private var quotes = mutableListOf<Quotation>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_quotation_compare)

        rvQuotationList = findViewById(R.id.rvQuotationList)
        rvQuotationList.layoutManager = LinearLayoutManager(this)

        quotes = mutableListOf(
            Quotation(
                id = "quote_001",
                quotationNumber = "SK-QT-2026-001",
                jobId = "job_faridabad_01",
                customerId = "usr_customer_amit",
                workerId = "wkr_rajesh_mason",
                workerName = "Rajesh Mistri (राजेश)",
                workerRole = "Senior Mason / Raj Mistri",
                workerRating = 4.9,
                workerExperienceYears = 15,
                workerDistanceKm = 1.2,
                labourCharges = 21600.0,
                materialCharges = 0.0,
                additionalCharges = 1200.0,
                totalAmount = 22800.0,
                estimatedDurationDays = 12,
                status = QuotationStatusEnum.PENDING
            ),
            Quotation(
                id = "quote_002",
                quotationNumber = "SK-QT-2026-002",
                jobId = "job_faridabad_01",
                customerId = "usr_customer_amit",
                workerId = "wkr_sharma_contractor",
                workerName = "Sharma Builders (शर्मा ठेकेदार)",
                workerRole = "Turnkey Contractor",
                workerRating = 5.0,
                workerExperienceYears = 18,
                workerDistanceKm = 1.8,
                labourCharges = 24000.0,
                materialCharges = 0.0,
                additionalCharges = 0.0,
                totalAmount = 24000.0,
                estimatedDurationDays = 10,
                status = QuotationStatusEnum.PENDING
            ),
            Quotation(
                id = "quote_003",
                quotationNumber = "SK-QT-2026-003",
                jobId = "job_faridabad_01",
                customerId = "usr_customer_amit",
                workerId = "wkr_dinesh_mason",
                workerName = "Dinesh Kumar (दिनेश मिस्त्री)",
                workerRole = "Mason",
                workerRating = 4.7,
                workerExperienceYears = 9,
                workerDistanceKm = 3.1,
                labourCharges = 19200.0,
                materialCharges = 0.0,
                additionalCharges = 800.0,
                totalAmount = 20000.0,
                estimatedDurationDays = 14,
                status = QuotationStatusEnum.PENDING
            )
        )

        quotationAdapter = QuotationAdapter(quotes) { selectedQuote ->
            // Enforce single-winner constraint: Award selected quote, reject all other competing quotes
            val updated = quotes.map { q ->
                if (q.id == selectedQuote.id) {
                    q.copy(status = QuotationStatusEnum.ACCEPTED)
                } else if (q.status == QuotationStatusEnum.PENDING) {
                    q.copy(status = QuotationStatusEnum.REJECTED)
                } else {
                    q
                }
            }
            quotes.clear()
            quotes.addAll(updated)
            quotationAdapter.updateData(quotes)

            Toast.makeText(
                this,
                "Work Awarded to ${selectedQuote.workerName}! Other competing quotes closed (Single-Winner Rule). Direct settlement with worker.",
                Toast.LENGTH_LONG
            ).show()
        }

        rvQuotationList.adapter = quotationAdapter
    }
}


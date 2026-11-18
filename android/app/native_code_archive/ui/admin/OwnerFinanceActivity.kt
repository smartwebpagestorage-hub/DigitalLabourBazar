package in.smartkaam.ui.admin

import android.os.Bundle
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.FinancialRecord
import in.smartkaam.data.model.MonetizationMode

class OwnerFinanceActivity : AppCompatActivity() {

    private lateinit var tvGrossRevenue: TextView
    private lateinit var tvNetProfit: TextView
    private lateinit var btnToggleMode: MaterialButton
    private lateinit var btnExportReport: MaterialButton
    private lateinit var rvFinanceTransactions: RecyclerView

    private var currentMode = MonetizationMode.FREE_LAUNCH_MODE

    private val demoRecords = listOf(
        FinancialRecord(
            id = "rec_rev_01",
            type = "REVENUE",
            sourceOrCategory = "SUBSCRIPTION",
            description = "Gold Contractor Plan - R.K. Builders (Faridabad)",
            amount = 7999.0,
            gstRate = 18.0,
            gstAmount = 1220.0,
            netAmount = 6779.0,
            date = "2026-03-01",
            paymentRef = "UPI/606112998412"
        ),
        FinancialRecord(
            id = "rec_rev_02",
            type = "REVENUE",
            sourceOrCategory = "FEATURED_LISTING",
            description = "Top Search Boost (30 Days) - Dinesh Mason",
            amount = 570.0,
            gstRate = 18.0,
            gstAmount = 87.0,
            netAmount = 483.0,
            date = "2026-03-03",
            paymentRef = "UPI/606398451290"
        ),
        FinancialRecord(
            id = "rec_rev_03",
            type = "REVENUE",
            sourceOrCategory = "ADVERTISEMENT",
            description = "UltraTech Cement Authorized Dealer Banner Ad",
            amount = 3500.0,
            gstRate = 18.0,
            gstAmount = 534.0,
            netAmount = 2966.0,
            date = "2026-03-05",
            paymentRef = "NEFT/HDFC9082"
        ),
        FinancialRecord(
            id = "rec_exp_01",
            type = "EXPENSE",
            sourceOrCategory = "SERVER_INFRA",
            description = "Google Cloud & Firebase Blaze Plan",
            amount = 1450.0,
            gstRate = 0.0,
            gstAmount = 0.0,
            netAmount = 1450.0,
            date = "2026-03-01",
            paymentRef = "VISA-CORP-4011"
        ),
        FinancialRecord(
            id = "rec_exp_02",
            type = "EXPENSE",
            sourceOrCategory = "SMS_OTP",
            description = "MSG91 Indian DLT SMS Gateway OTPs",
            amount = 680.0,
            gstRate = 0.0,
            gstAmount = 0.0,
            netAmount = 680.0,
            date = "2026-03-02",
            paymentRef = "VISA-CORP-4011"
        )
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_owner_finance)

        tvGrossRevenue = findViewById(R.id.tvGrossRevenue)
        tvNetProfit = findViewById(R.id.tvNetProfit)
        btnToggleMode = findViewById(R.id.btnToggleMode)
        btnExportReport = findViewById(R.id.btnExportReport)
        rvFinanceTransactions = findViewById(R.id.rvFinanceTransactions)

        rvFinanceTransactions.layoutManager = LinearLayoutManager(this)
        rvFinanceTransactions.adapter = FinanceTransactionAdapter(demoRecords)

        btnToggleMode.setOnClickListener {
            if (currentMode == MonetizationMode.FREE_LAUNCH_MODE) {
                currentMode = MonetizationMode.MONETIZATION_ACTIVE
                btnToggleMode.text = "Mode: Paid Monetization"
                Toast.makeText(this, "Switched to Paid Monetization Mode!", Toast.LENGTH_SHORT).show()
            } else {
                currentMode = MonetizationMode.FREE_LAUNCH_MODE
                btnToggleMode.text = "Mode: 100% Free Launch"
                Toast.makeText(this, "Switched to 100% Free Launch Mode!", Toast.LENGTH_SHORT).show()
            }
        }

        btnExportReport.setOnClickListener {
            Toast.makeText(this, "Exporting Smart Kaam GST P&L Report (CSV)...", Toast.LENGTH_LONG).show()
        }
    }
}


package in.smartkaam.ui.agreement

import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import in.smartkaam.R

class WorkAgreementActivity : AppCompatActivity() {

    private lateinit var tvAgreementNumber: TextView
    private lateinit var tvPartiesDetails: TextView
    private lateinit var tvTotalAgreedAmount: TextView
    private lateinit var btnSignCustomer: Button
    private lateinit var btnSignWorker: Button
    private lateinit var tvSignStatus: TextView

    private var customerSigned = true
    private var workerSigned = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_work_agreement)

        tvAgreementNumber = findViewById(R.id.tvAgreementNumber)
        tvPartiesDetails = findViewById(R.id.tvPartiesDetails)
        tvTotalAgreedAmount = findViewById(R.id.tvTotalAgreedAmount)
        btnSignCustomer = findViewById(R.id.btnSignCustomer)
        btnSignWorker = findViewById(R.id.btnSignWorker)
        tvSignStatus = findViewById(R.id.tvSignStatus)

        updateStatus()

        btnSignCustomer.setOnClickListener {
            customerSigned = true
            updateStatus()
            Toast.makeText(this, "Customer Digital Signature Recorded!", Toast.LENGTH_SHORT).show()
        }

        btnSignWorker.setOnClickListener {
            workerSigned = true
            updateStatus()
            Toast.makeText(this, "Worker Digital Signature Recorded! Agreement is now ACTIVE.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun updateStatus() {
        if (customerSigned && workerSigned) {
            tvSignStatus.text = "Status: ACTIVE & Dually Signed"
            tvSignStatus.setTextColor(android.graphics.Color.parseColor("#34D399"))
        } else if (customerSigned) {
            tvSignStatus.text = "Status: Pending Worker Counter-Signature"
            tvSignStatus.setTextColor(android.graphics.Color.parseColor("#F59E0B"))
        } else {
            tvSignStatus.text = "Status: Pending Signatures"
            tvSignStatus.setTextColor(android.graphics.Color.parseColor("#94A3B8"))
        }
    }
}


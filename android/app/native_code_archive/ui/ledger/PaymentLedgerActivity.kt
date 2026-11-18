package in.smartkaam.ui.ledger

import android.os.Bundle
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.DirectPaymentReceipt
import in.smartkaam.data.model.PaymentMode

class PaymentLedgerActivity : AppCompatActivity() {

    private lateinit var tvTotalLabourPaid: TextView
    private lateinit var tvGrandTotalSpent: TextView
    private lateinit var btnRecordPayment: MaterialButton
    private lateinit var rvPaymentReceipts: RecyclerView

    private val demoReceipts = mutableListOf(
        DirectPaymentReceipt(
            id = "rcp_001",
            receiptNumber = "SK-RCP-2026-001",
            agreementId = "agr_faridabad_01",
            customerId = "usr_customer_amit",
            customerName = "Amit Gupta (अमित गुप्ता)",
            workerId = "wkr_rajesh_mason",
            workerName = "Rajesh Mistri (राजेश मिस्त्री)",
            workerRole = "Senior Mason / राज मिस्त्री",
            amount = 5000.0,
            paymentMode = PaymentMode.DIRECT_UPI,
            transactionReference = "UPI/606718293041/GPay",
            purpose = "Milestone 1 Settlement: Site Layout, Foundation & PCC Lean Bed (Sector 15)",
            receiptDate = "2026-03-07"
        ),
        DirectPaymentReceipt(
            id = "rcp_002",
            receiptNumber = "SK-RCP-2026-002",
            agreementId = "agr_faridabad_01",
            customerId = "usr_customer_amit",
            customerName = "Amit Gupta (अमित गुप्ता)",
            workerId = "wkr_vikram_carpenter",
            workerName = "Vikram Singh (विक्रम)",
            workerRole = "Shuttering Carpenter / बढ़ई",
            amount = 2500.0,
            paymentMode = PaymentMode.CASH,
            transactionReference = "CASH-SETTLE-VOUCHER-02",
            purpose = "Stage 1 Shuttering & Scaffolding advance settlement",
            receiptDate = "2026-03-08"
        )
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_payment_ledger)

        tvTotalLabourPaid = findViewById(R.id.tvTotalLabourPaid)
        tvGrandTotalSpent = findViewById(R.id.tvGrandTotalSpent)
        btnRecordPayment = findViewById(R.id.btnRecordPayment)
        rvPaymentReceipts = findViewById(R.id.rvPaymentReceipts)

        rvPaymentReceipts.layoutManager = LinearLayoutManager(this)
        rvPaymentReceipts.adapter = PaymentReceiptAdapter(demoReceipts) { receipt ->
            showVoucherDialog(receipt)
        }

        btnRecordPayment.setOnClickListener {
            Toast.makeText(this, "Record Direct Payment (Peer-to-Peer UPI/Cash) Dialog", Toast.LENGTH_LONG).show()
        }
    }

    private fun showVoucherDialog(receipt: DirectPaymentReceipt) {
        AlertDialog.Builder(this)
            .setTitle("Digital Payment Voucher: ${receipt.receiptNumber}")
            .setMessage(
                "Paid To: ${receipt.workerName} (${receipt.workerRole})\n" +
                "Amount: ₹${receipt.amount.toInt()}\n" +
                "Date: ${receipt.receiptDate}\n" +
                "Mode: ${receipt.paymentMode}\n" +
                "Reference: ${receipt.transactionReference}\n" +
                "Purpose: ${receipt.purpose}\n\n" +
                "Verified Non-Escrow Record • 0% Platform Commission"
            )
            .setPositiveButton("Print / Share") { dialog, _ ->
                dialog.dismiss()
                Toast.makeText(this, "Receipt shared as PDF voucher!", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Close") { dialog, _ -> dialog.dismiss() }
            .show()
    }
}


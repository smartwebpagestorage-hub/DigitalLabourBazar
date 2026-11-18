package in.smartkaam.ui.ledger

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.DirectPaymentReceipt

class PaymentReceiptAdapter(
    private val receipts: List<DirectPaymentReceipt>,
    private val onVoucherClicked: (DirectPaymentReceipt) -> Unit
) : RecyclerView.Adapter<PaymentReceiptAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvReceiptNumber: TextView = view.findViewById(R.id.tvReceiptNumber)
        val tvReceiptDate: TextView = view.findViewById(R.id.tvReceiptDate)
        val tvPayeeName: TextView = view.findViewById(R.id.tvPayeeName)
        val tvPayeeRole: TextView = view.findViewById(R.id.tvPayeeRole)
        val tvReceiptAmount: TextView = view.findViewById(R.id.tvReceiptAmount)
        val tvReceiptPurpose: TextView = view.findViewById(R.id.tvReceiptPurpose)
        val tvPaymentMode: TextView = view.findViewById(R.id.tvPaymentMode)
        val tvReferenceNumber: TextView = view.findViewById(R.id.tvReferenceNumber)
        val btnViewVoucher: MaterialButton = view.findViewById(R.id.btnViewVoucher)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_payment_receipt, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val receipt = receipts[position]
        holder.tvReceiptNumber.text = receipt.receiptNumber
        holder.tvReceiptDate.text = receipt.receiptDate
        holder.tvPayeeName.text = receipt.workerName
        holder.tvPayeeRole.text = receipt.workerRole
        holder.tvReceiptAmount.text = "₹${receipt.amount.toInt()}"
        holder.tvReceiptPurpose.text = receipt.purpose
        holder.tvPaymentMode.text = receipt.paymentMode.name.replace("_", " ")
        holder.tvReferenceNumber.text = "Ref: ${receipt.transactionReference}"

        holder.btnViewVoucher.setOnClickListener {
            onVoucherClicked(receipt)
        }
    }

    override fun getItemCount(): Int = receipts.size
}


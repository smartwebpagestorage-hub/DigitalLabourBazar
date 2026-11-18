package in.smartkaam.ui.admin

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.FinancialRecord

class FinanceTransactionAdapter(
    private val records: List<FinancialRecord>
) : RecyclerView.Adapter<FinanceTransactionAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvTxnType: TextView = view.findViewById(R.id.tvTxnType)
        val tvTxnCategory: TextView = view.findViewById(R.id.tvTxnCategory)
        val tvTxnDate: TextView = view.findViewById(R.id.tvTxnDate)
        val tvTxnDesc: TextView = view.findViewById(R.id.tvTxnDesc)
        val tvTxnGst: TextView = view.findViewById(R.id.tvTxnGst)
        val tvTxnAmount: TextView = view.findViewById(R.id.tvTxnAmount)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_finance_transaction, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val record = records[position]
        holder.tvTxnType.text = record.type
        holder.tvTxnCategory.text = record.sourceOrCategory.replace("_", " ")
        holder.tvTxnDate.text = record.date
        holder.tvTxnDesc.text = record.description
        holder.tvTxnGst.text = if (record.gstAmount > 0) "GST 18%: ₹${record.gstAmount.toInt()}" else "No GST"
        holder.tvTxnAmount.text = "₹${record.amount.toInt()}"

        if (record.type == "REVENUE") {
            holder.tvTxnType.setBackgroundColor(Color.parseColor("#064E3B"))
            holder.tvTxnType.setTextColor(Color.parseColor("#34D399"))
            holder.tvTxnAmount.setTextColor(Color.parseColor("#10B981"))
        } else {
            holder.tvTxnType.setBackgroundColor(Color.parseColor("#4C0519"))
            holder.tvTxnType.setTextColor(Color.parseColor("#FB7185"))
            holder.tvTxnAmount.setTextColor(Color.parseColor("#F43F5E"))
        }
    }

    override fun getItemCount(): Int = records.size
}


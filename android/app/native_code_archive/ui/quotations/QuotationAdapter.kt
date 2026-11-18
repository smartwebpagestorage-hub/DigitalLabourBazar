package in.smartkaam.ui.quotations

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.Quotation
import java.text.NumberFormat
import java.util.Locale

class QuotationAdapter(
    private var quotations: List<Quotation>,
    private val onAwardClick: (Quotation) -> Unit
) : RecyclerView.Adapter<QuotationAdapter.QuotationViewHolder>() {

    class QuotationViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val tvQuotationNumber: TextView = itemView.findViewById(R.id.tvQuotationNumber)
        val tvQuotationStatus: TextView = itemView.findViewById(R.id.tvQuotationStatus)
        val tvWorkerName: TextView = itemView.findViewById(R.id.tvWorkerName)
        val tvWorkerRole: TextView = itemView.findViewById(R.id.tvWorkerRole)
        val tvWorkerDistance: TextView = itemView.findViewById(R.id.tvWorkerDistance)
        val tvTotalAmount: TextView = itemView.findViewById(R.id.tvTotalAmount)
        val tvLabourCharges: TextView = itemView.findViewById(R.id.tvLabourCharges)
        val tvEstimatedDays: TextView = itemView.findViewById(R.id.tvEstimatedDays)
        val btnAwardWork: Button = itemView.findViewById(R.id.btnAwardWork)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): QuotationViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_quotation_card, parent, false)
        return QuotationViewHolder(view)
    }

    override fun onBindViewHolder(holder: QuotationViewHolder, position: Int) {
        val quote = quotations[position]
        val inFormatter = NumberFormat.getCurrencyInstance(Locale("en", "IN"))

        holder.tvQuotationNumber.text = quote.quotationNumber
        holder.tvQuotationStatus.text = quote.status.name
        holder.tvWorkerName.text = quote.workerName
        holder.tvWorkerRole.text = "${quote.workerRole} • ${quote.workerRating} ★ (${quote.workerExperienceYears} yrs)"
        holder.tvWorkerDistance.text = "${quote.workerDistanceKm} km away in Faridabad"
        holder.tvTotalAmount.text = inFormatter.format(quote.totalAmount)
        holder.tvLabourCharges.text = inFormatter.format(quote.labourCharges)
        holder.tvEstimatedDays.text = "${quote.estimatedDurationDays} Days"

        holder.btnAwardWork.setOnClickListener {
            onAwardClick(quote)
        }
    }

    override fun getItemCount(): Int = quotations.size

    fun updateData(newQuotes: List<Quotation>) {
        quotations = newQuotes
        notifyDataSetChanged()
    }
}


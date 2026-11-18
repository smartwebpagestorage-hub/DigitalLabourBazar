package in.smartkaam.ui.admin

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.DisputeTicket

class AdminDisputeAdapter(
    private val disputes: List<DisputeTicket>,
    private val onResolveClicked: (DisputeTicket) -> Unit
) : RecyclerView.Adapter<AdminDisputeAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvTicketNumber: TextView = view.findViewById(R.id.tvTicketNumber)
        val tvDisputeCategory: TextView = view.findViewById(R.id.tvDisputeCategory)
        val tvDisputeStatus: TextView = view.findViewById(R.id.tvDisputeStatus)
        val tvParties: TextView = view.findViewById(R.id.tvParties)
        val tvDisputeDesc: TextView = view.findViewById(R.id.tvDisputeDesc)
        val btnResolveDispute: MaterialButton = view.findViewById(R.id.btnResolveDispute)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_admin_dispute, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val dispute = disputes[position]
        holder.tvTicketNumber.text = dispute.ticketNumber
        holder.tvDisputeCategory.text = dispute.category.name.replace("_", " ")
        holder.tvDisputeStatus.text = dispute.status.name
        holder.tvParties.text = "From: ${dispute.complainantName} vs ${dispute.respondentName}"
        holder.tvDisputeDesc.text = dispute.description

        holder.btnResolveDispute.setOnClickListener {
            onResolveClicked(dispute)
        }
    }

    override fun getItemCount(): Int = disputes.size
}


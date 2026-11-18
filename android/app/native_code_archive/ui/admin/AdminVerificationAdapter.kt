package in.smartkaam.ui.admin

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.VerificationRequest
import in.smartkaam.data.model.VerificationStatus

class AdminVerificationAdapter(
    private val requests: List<VerificationRequest>,
    private val onApprove: (VerificationRequest) -> Unit,
    private val onReject: (VerificationRequest) -> Unit
) : RecyclerView.Adapter<AdminVerificationAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvWorkerName: TextView = view.findViewById(R.id.tvWorkerName)
        val tvWorkerRole: TextView = view.findViewById(R.id.tvWorkerRole)
        val tvKycStatus: TextView = view.findViewById(R.id.tvKycStatus)
        val tvDocDetails: TextView = view.findViewById(R.id.tvDocDetails)
        val btnRejectKyc: MaterialButton = view.findViewById(R.id.btnRejectKyc)
        val btnApproveKyc: MaterialButton = view.findViewById(R.id.btnApproveKyc)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_admin_verification, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val req = requests[position]
        holder.tvWorkerName.text = req.userName
        holder.tvWorkerRole.text = "${req.role} • ${req.sector}, ${req.city}"
        holder.tvKycStatus.text = req.status.name
        holder.tvDocDetails.text = "Doc: ${req.documentType} • Number: ${req.documentNumber}"

        if (req.status == VerificationStatus.PENDING) {
            holder.btnApproveKyc.visibility = View.VISIBLE
            holder.btnRejectKyc.visibility = View.VISIBLE
            holder.btnApproveKyc.setOnClickListener { onApprove(req) }
            holder.btnRejectKyc.setOnClickListener { onReject(req) }
        } else {
            holder.btnApproveKyc.visibility = View.GONE
            holder.btnRejectKyc.visibility = View.GONE
        }
    }

    override fun getItemCount(): Int = requests.size
}


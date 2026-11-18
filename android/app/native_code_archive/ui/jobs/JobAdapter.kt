package in.smartkaam.ui.jobs

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.JobPost

class JobAdapter(
    private var jobs: List<JobPost>,
    private val onBidClick: (JobPost) -> Unit
) : RecyclerView.Adapter<JobAdapter.JobViewHolder>() {

    class JobViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val tvJobCategory: TextView = itemView.findViewById(R.id.tvJobCategory)
        val tvJobStatus: TextView = itemView.findViewById(R.id.tvJobStatus)
        val tvJobTitle: TextView = itemView.findViewById(R.id.tvJobTitle)
        val tvJobLocation: TextView = itemView.findViewById(R.id.tvJobLocation)
        val tvJobDescription: TextView = itemView.findViewById(R.id.tvJobDescription)
        val tvJobBudget: TextView = itemView.findViewById(R.id.tvJobBudget)
        val tvJobWorkers: TextView = itemView.findViewById(R.id.tvJobWorkers)
        val tvJobDuration: TextView = itemView.findViewById(R.id.tvJobDuration)
        val tvApplicationsCount: TextView = itemView.findViewById(R.id.tvApplicationsCount)
        val btnPlaceBid: Button = itemView.findViewById(R.id.btnPlaceBid)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): JobViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_job_card, parent, false)
        return JobViewHolder(view)
    }

    override fun onBindViewHolder(holder: JobViewHolder, position: Int) {
        val job = jobs[position]
        holder.tvJobCategory.text = job.categoryId.uppercase()
        holder.tvJobStatus.text = job.status
        holder.tvJobTitle.text = job.title
        holder.tvJobLocation.text = "${job.sector}, ${job.city}"
        holder.tvJobDescription.text = job.description
        holder.tvJobBudget.text = "₹${job.budgetAmount.toInt()}/${job.budgetType.name.lowercase()}"
        holder.tvJobWorkers.text = "${job.workersNeeded} Workers"
        holder.tvJobDuration.text = "${job.durationDays} Days"
        holder.tvApplicationsCount.text = "${job.applicationsCount} bids received"

        holder.btnPlaceBid.setOnClickListener {
            onBidClick(job)
        }
    }

    override fun getItemCount(): Int = jobs.size

    fun updateData(newJobs: List<JobPost>) {
        jobs = newJobs
        notifyDataSetChanged()
    }
}


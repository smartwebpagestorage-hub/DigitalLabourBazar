package `in`.smartkaam.ui.marketplace

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import `in`.smartkaam.data.model.WorkerSearchResult
import `in`.smartkaam.databinding.ItemWorkerCardBinding

class WorkerAdapter(
    private var workers: List<WorkerSearchResult>,
    private val onHireClick: (WorkerSearchResult) -> Unit,
    private val onViewRatesClick: (WorkerSearchResult) -> Unit
) : RecyclerView.Adapter<WorkerAdapter.WorkerViewHolder>() {

    inner class WorkerViewHolder(val binding: ItemWorkerCardBinding) :
        RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): WorkerViewHolder {
        val binding = ItemWorkerCardBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return WorkerViewHolder(binding)
    }

    override fun onBindViewHolder(holder: WorkerViewHolder, position: Int) {
        val worker = workers[position]
        with(holder.binding) {
            tvWorkerName.text = worker.fullName
            tvWorkerRole.text = "${worker.primaryRole} • ${worker.sector}"
            tvWorkerDistance.text = "${worker.distanceKm} km away"
            tvRatingJobs.text = "★ ${worker.ratingAverage} (${worker.completedJobsCount} jobs)"
            tvPrimaryRate.text = worker.primaryRate

            btnHireWorker.setOnClickListener { onHireClick(worker) }
            btnViewRates.setOnClickListener { onViewRatesClick(worker) }
        }
    }

    override fun getItemCount(): Int = workers.size

    fun updateData(newWorkers: List<WorkerSearchResult>) {
        workers = newWorkers
        notifyDataSetChanged()
    }
}


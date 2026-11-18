package in.smartkaam.ui.ledger

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.AttendanceRecord
import in.smartkaam.data.model.AttendanceStatus
import in.smartkaam.data.model.WorkerLedgerSummary

class AttendanceAdapter(
    private val workers: List<WorkerLedgerSummary>,
    private val onStatusChanged: (WorkerLedgerSummary, AttendanceStatus) -> Unit,
    private val onAdvanceClicked: (WorkerLedgerSummary) -> Unit,
    private val onSettleClicked: (WorkerLedgerSummary) -> Unit
) : RecyclerView.Adapter<AttendanceAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvWorkerName: TextView = view.findViewById(R.id.tvWorkerName)
        val tvWorkerRole: TextView = view.findViewById(R.id.tvWorkerRole)
        val tvDailyWageEarned: TextView = view.findViewById(R.id.tvDailyWageEarned)
        val tvOTHours: TextView = view.findViewById(R.id.tvOTHours)
        val tvKhataBalance: TextView = view.findViewById(R.id.tvKhataBalance)
        val btnPresent: MaterialButton = view.findViewById(R.id.btnStatusPresent)
        val btnHalfDay: MaterialButton = view.findViewById(R.id.btnStatusHalfDay)
        val btnAbsent: MaterialButton = view.findViewById(R.id.btnStatusAbsent)
        val btnAdvance: MaterialButton = view.findViewById(R.id.btnWorkerAdvance)
        val btnSettle: MaterialButton = view.findViewById(R.id.btnWorkerSettle)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_attendance_worker, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val worker = workers[position]
        holder.tvWorkerName.text = worker.workerName
        holder.tvWorkerRole.text = "${worker.workerRole} • ₹${worker.dailyRate.toInt()}/day • OT ₹${worker.overtimeRate.toInt()}/hr"
        holder.tvDailyWageEarned.text = "₹${worker.dailyRate.toInt()}"
        holder.tvOTHours.text = "OT: ${worker.overtimeHours} hrs • Days: ${worker.totalWorkDays}"
        holder.tvKhataBalance.text = "Net Bal: ₹${worker.netBalancePayable.toInt()}"

        // Set status buttons
        holder.btnPresent.setOnClickListener {
            highlightStatus(holder, AttendanceStatus.PRESENT)
            onStatusChanged(worker, AttendanceStatus.PRESENT)
        }
        holder.btnHalfDay.setOnClickListener {
            highlightStatus(holder, AttendanceStatus.HALF_DAY)
            onStatusChanged(worker, AttendanceStatus.HALF_DAY)
        }
        holder.btnAbsent.setOnClickListener {
            highlightStatus(holder, AttendanceStatus.ABSENT)
            onStatusChanged(worker, AttendanceStatus.ABSENT)
        }

        holder.btnAdvance.setOnClickListener { onAdvanceClicked(worker) }
        holder.btnSettle.setOnClickListener { onSettleClicked(worker) }
    }

    private fun highlightStatus(holder: ViewHolder, status: AttendanceStatus) {
        holder.btnPresent.setBackgroundColor(if (status == AttendanceStatus.PRESENT) Color.parseColor("#059669") else Color.parseColor("#334155"))
        holder.btnHalfDay.setBackgroundColor(if (status == AttendanceStatus.HALF_DAY) Color.parseColor("#F59E0B") else Color.parseColor("#334155"))
        holder.btnAbsent.setBackgroundColor(if (status == AttendanceStatus.ABSENT) Color.parseColor("#E11D48") else Color.parseColor("#334155"))
    }

    override fun getItemCount(): Int = workers.size
}


package in.smartkaam.ui.ledger

import android.content.Intent
import android.os.Bundle
import android.widget.ImageButton
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.AttendanceStatus
import in.smartkaam.data.model.WorkerLedgerSummary

class AttendanceActivity : AppCompatActivity() {

    private lateinit var tvCurrentDate: TextView
    private lateinit var tvTotalWages: TextView
    private lateinit var tvNetBalance: TextView
    private lateinit var btnPrevDay: ImageButton
    private lateinit var btnNextDay: ImageButton
    private lateinit var btnMarkAllPresent: MaterialButton
    private lateinit var btnExportHaziri: MaterialButton
    private lateinit var btnViewLedger: MaterialButton
    private lateinit var rvAttendanceWorkers: RecyclerView

    private val demoWorkers = mutableListOf(
        WorkerLedgerSummary(
            workerId = "wkr_rajesh_mason",
            workerName = "Rajesh Mistri (राजेश)",
            workerRole = "Senior Mason / राज मिस्त्री",
            dailyRate = 900.0,
            overtimeRate = 150.0,
            presentDays = 3,
            halfDays = 1,
            absentDays = 0,
            totalWorkDays = 3.5,
            overtimeHours = 3,
            totalWagesEarned = 3600.0,
            totalAdvancePaid = 1500.0,
            netBalancePayable = 2100.0
        ),
        WorkerLedgerSummary(
            workerId = "wkr_sunil_helper",
            workerName = "Sunil Helper (सुनील)",
            workerRole = "Construction Labour / हेल्पर",
            dailyRate = 650.0,
            overtimeRate = 100.0,
            presentDays = 3,
            halfDays = 1,
            absentDays = 0,
            totalWorkDays = 3.5,
            overtimeHours = 3,
            totalWagesEarned = 2575.0,
            totalAdvancePaid = 500.0,
            netBalancePayable = 2075.0
        ),
        WorkerLedgerSummary(
            workerId = "wkr_vikram_carpenter",
            workerName = "Vikram Singh (विक्रम)",
            workerRole = "Shuttering Carpenter / बढ़ई",
            dailyRate = 850.0,
            overtimeRate = 130.0,
            presentDays = 3,
            halfDays = 0,
            absentDays = 0,
            totalWorkDays = 3.0,
            overtimeHours = 2,
            totalWagesEarned = 2810.0,
            totalAdvancePaid = 1000.0,
            netBalancePayable = 1810.0
        )
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_attendance)

        tvCurrentDate = findViewById(R.id.tvCurrentDate)
        tvTotalWages = findViewById(R.id.tvTotalWages)
        tvNetBalance = findViewById(R.id.tvNetBalance)
        btnPrevDay = findViewById(R.id.btnPrevDay)
        btnNextDay = findViewById(R.id.btnNextDay)
        btnMarkAllPresent = findViewById(R.id.btnMarkAllPresent)
        btnExportHaziri = findViewById(R.id.btnExportHaziri)
        btnViewLedger = findViewById(R.id.btnViewLedger)
        rvAttendanceWorkers = findViewById(R.id.rvAttendanceWorkers)

        rvAttendanceWorkers.layoutManager = LinearLayoutManager(this)
        rvAttendanceWorkers.adapter = AttendanceAdapter(
            workers = demoWorkers,
            onStatusChanged = { worker, status ->
                Toast.makeText(this, "${worker.workerName}: Attendance marked as $status", Toast.LENGTH_SHORT).show()
            },
            onAdvanceClicked = { worker ->
                Toast.makeText(this, "Advance dialog opened for ${worker.workerName} (Net Bal: ₹${worker.netBalancePayable.toInt()})", Toast.LENGTH_LONG).show()
            },
            onSettleClicked = { worker ->
                Toast.makeText(this, "Wage balance of ₹${worker.netBalancePayable.toInt()} settled with receipt voucher!", Toast.LENGTH_LONG).show()
            }
        )

        btnExportHaziri.setOnClickListener {
            Toast.makeText(this, "Exporting Smart Kaam Haziri Register (CSV/Excel) to Downloads...", Toast.LENGTH_LONG).show()
        }

        btnViewLedger.setOnClickListener {
            startActivity(Intent(this, PaymentLedgerActivity::class.java))
        }

        btnMarkAllPresent.setOnClickListener {
            Toast.makeText(this, "All ${demoWorkers.size} workers marked Present for today!", Toast.LENGTH_SHORT).show()
        }

        btnPrevDay.setOnClickListener {
            tvCurrentDate.text = "2026-03-07 (Saturday)"
        }

        btnNextDay.setOnClickListener {
            tvCurrentDate.text = "2026-03-09 (Monday)"
        }
    }
}


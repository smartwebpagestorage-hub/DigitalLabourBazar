package in.smartkaam.ui.jobs

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.BudgetTypeEnum
import in.smartkaam.data.model.JobPost
import in.smartkaam.ui.calculator.CostCalculatorActivity

class JobsBoardActivity : AppCompatActivity() {

    private lateinit var rvJobsList: RecyclerView
    private lateinit var btnPostRequirement: Button
    private lateinit var btnOpenCalculator: Button
    private lateinit var jobAdapter: JobAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_jobs_board)

        rvJobsList = findViewById(R.id.rvJobsList)
        btnPostRequirement = findViewById(R.id.btnPostRequirement)
        btnOpenCalculator = findViewById(R.id.btnOpenCalculator)

        rvJobsList.layoutManager = LinearLayoutManager(this)

        val sampleJobs = listOf(
            JobPost(
                id = "job_faridabad_01",
                customerId = "usr_customer_amit",
                customerName = "Amit Gupta (अमित गुप्ता)",
                title = "3-BHK Brick Wall Construction & Plaster Work",
                description = "Need experienced raj mistri with 2 helpers for complete boundary wall and 2nd floor room construction in Sector 15.",
                primaryRole = "MASON",
                categoryId = "masonry",
                skillsRequired = listOf("Brick Wall Construction", "Cement Plastering"),
                sector = "Sector 15",
                city = "Faridabad",
                budgetType = BudgetTypeEnum.DAILY,
                budgetAmount = 900.0,
                durationDays = 12,
                workersNeeded = 3,
                status = "OPEN",
                applicationsCount = 3
            ),
            JobPost(
                id = "job_faridabad_02",
                customerId = "usr_customer_2",
                customerName = "Sunita Verma (सुनीता वर्मा)",
                title = "Bathroom & Balcony Floor Tile Laying (450 Sq Ft)",
                description = "Looking for a skilled tile mistri for vitrified floor tiles and kitchen granite counter fixing in Sector 21C.",
                primaryRole = "TILE_MARBLE",
                categoryId = "tiling_marble",
                skillsRequired = listOf("Floor Tile Fitting", "Kitchen Granite Slab Counter"),
                sector = "Sector 21C",
                city = "Faridabad",
                budgetType = BudgetTypeEnum.SQFT,
                budgetAmount = 35.0,
                durationDays = 4,
                workersNeeded = 2,
                status = "OPEN",
                applicationsCount = 2
            )
        )

        jobAdapter = JobAdapter(sampleJobs) { job ->
            Toast.makeText(this, "Direct Bid Dialog for: ${job.title}", Toast.LENGTH_SHORT).show()
        }
        rvJobsList.adapter = jobAdapter

        btnOpenCalculator.setOnClickListener {
            startActivity(Intent(this, CostCalculatorActivity::class.java))
        }

        btnPostRequirement.setOnClickListener {
            Toast.makeText(this, "Opening Post Requirement Wizard (Faridabad)", Toast.LENGTH_SHORT).show()
        }
    }
}


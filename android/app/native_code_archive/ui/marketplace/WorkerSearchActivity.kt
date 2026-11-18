package `in`.smartkaam.ui.marketplace

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import `in`.smartkaam.data.model.WorkerSearchResult
import `in`.smartkaam.databinding.ActivityWorkerSearchBinding

class WorkerSearchActivity : AppCompatActivity() {

    private lateinit var binding: ActivityWorkerSearchBinding
    private lateinit var adapter: WorkerAdapter

    // Seed mock workers for Faridabad hub
    private val allWorkers = listOf(
        WorkerSearchResult(
            id = "wkr_1",
            fullName = "Rajesh Mistri (राजेश)",
            primaryRole = "Mason",
            sector = "Sector 15",
            distanceKm = 1.2,
            ratingAverage = 4.9,
            completedJobsCount = 142,
            primaryRate = "₹900/day"
        ),
        WorkerSearchResult(
            id = "wkr_2",
            fullName = "Sunil Helper (सुनील)",
            primaryRole = "Labour",
            sector = "NIT 2",
            distanceKm = 3.4,
            ratingAverage = 4.7,
            completedJobsCount = 89,
            primaryRate = "₹650/day"
        ),
        WorkerSearchResult(
            id = "wkr_3",
            fullName = "Ramesh Tiles (रमेश)",
            primaryRole = "Tile Worker",
            sector = "Sector 21C",
            distanceKm = 2.1,
            ratingAverage = 4.8,
            completedJobsCount = 110,
            primaryRate = "₹35/sq ft"
        ),
        WorkerSearchResult(
            id = "wkr_4",
            fullName = "Sharma Builders (शर्मा ठेकेदार)",
            primaryRole = "Contractor",
            sector = "Sector 14",
            distanceKm = 1.8,
            ratingAverage = 5.0,
            completedJobsCount = 74,
            primaryRate = "₹220/sq ft"
        )
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityWorkerSearchBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupRecyclerView()
        setupListeners()
    }

    private fun setupRecyclerView() {
        adapter = WorkerAdapter(
            workers = allWorkers,
            onHireClick = { worker ->
                Toast.makeText(this, "Work request sent to ${worker.fullName}!", Toast.LENGTH_SHORT).show()
            },
            onViewRatesClick = { worker ->
                Toast.makeText(this, "Showing all skill rates for ${worker.fullName}", Toast.LENGTH_SHORT).show()
            }
        )

        binding.rvWorkers.layoutManager = LinearLayoutManager(this)
        binding.rvWorkers.adapter = adapter
    }

    private fun setupListeners() {
        binding.chipGroupRadius.setOnCheckedStateChangeListener { _, checkedIds ->
            if (checkedIds.isEmpty()) return@setOnCheckedStateChangeListener
            val radius = when (checkedIds.first()) {
                binding.chip1km.id -> 1.0
                binding.chip5km.id -> 5.0
                binding.chip10km.id -> 10.0
                binding.chip20km.id -> 20.0
                else -> 50.0
            }

            val filtered = allWorkers.filter { it.distanceKm <= radius }
            adapter.updateData(filtered)
            Toast.makeText(this, "Filtered within $radius km", Toast.LENGTH_SHORT).show()
        }
    }
}


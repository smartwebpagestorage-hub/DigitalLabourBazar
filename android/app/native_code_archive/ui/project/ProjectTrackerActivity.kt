package in.smartkaam.ui.project

import android.os.Bundle
import android.widget.Button
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import in.smartkaam.R

class ProjectTrackerActivity : AppCompatActivity() {

    private lateinit var tvProjectProgress: TextView
    private lateinit var pbMilestones: ProgressBar
    private lateinit var btnSubmitStage2: Button

    private var stage2Submitted = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_project_tracker)

        tvProjectProgress = findViewById(R.id.tvProjectProgress)
        pbMilestones = findViewById(R.id.pbMilestones)
        btnSubmitStage2 = findViewById(R.id.btnSubmitStage2)

        btnSubmitStage2.setOnClickListener {
            stage2Submitted = true
            btnSubmitStage2.text = "Submitted (Pending Customer Check)"
            btnSubmitStage2.isEnabled = false
            tvProjectProgress.text = "50% Completed (Stage 2 Submitted for Verification)"
            pbMilestones.progress = 50
            Toast.makeText(this, "Stage 2 site completion submitted with photos to customer!", Toast.LENGTH_LONG).show()
        }
    }
}


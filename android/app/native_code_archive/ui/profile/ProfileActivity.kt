package `in`.smartkaam.ui.profile

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import `in`.smartkaam.databinding.ActivityProfileBinding
import `in`.smartkaam.ui.auth.LoginActivity

class ProfileActivity : AppCompatActivity() {

    private lateinit var binding: ActivityProfileBinding
    private var isWorkerMode = true

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val demoRole = intent.getStringExtra("DEMO_ROLE") ?: "MASON"
        setupProfile(demoRole)
        setupListeners()
    }

    private fun setupProfile(role: String) {
        if (role == "CUSTOMER") {
            isWorkerMode = false
            binding.tvProfileName.text = "Amit Gupta (अमित गुप्ता)"
            binding.tvProfileRole.text = "Customer (मकान मालिक) • Sector 14, Faridabad"
            binding.btnToggleActiveModeNative.text = "Customer Mode (Active)"
            binding.tvRating.text = "★ 5.0"
            binding.tvCompletedJobs.text = "12"
            binding.tvExperience.text = "Owner"
            binding.tvProfileBio.text = "Looking for skilled masons and turnkey construction contractors in Sector 14, Faridabad."
        } else {
            isWorkerMode = true
            binding.tvProfileName.text = "Rajesh Mistri (राजेश मिस्त्री)"
            binding.tvProfileRole.text = "Mason (राज मिस्त्री) • Sector 15, Faridabad"
            binding.btnToggleActiveModeNative.text = "Worker Mode (Active)"
            binding.tvRating.text = "★ 4.9"
            binding.tvCompletedJobs.text = "142"
            binding.tvExperience.text = "15 Yrs"
            binding.tvProfileBio.text = "15 years of experience in brickwork, plastering and RCC slab casting in Faridabad and NCR."
        }
    }

    private fun setupListeners() {
        binding.btnToggleActiveModeNative.setOnClickListener {
            isWorkerMode = !isWorkerMode
            if (isWorkerMode) {
                binding.btnToggleActiveModeNative.text = "Worker Mode (Active)"
                Toast.makeText(this, "Switched to Worker Mode (Get Jobs)", Toast.LENGTH_SHORT).show()
            } else {
                binding.btnToggleActiveModeNative.text = "Customer Mode (Active)"
                Toast.makeText(this, "Switched to Customer Mode (Hire Workers)", Toast.LENGTH_SHORT).show()
            }
        }

        binding.btnLogoutNative.setOnClickListener {
            startActivity(Intent(this, LoginActivity::class.java))
            finish()
        }
    }
}


package `in`.smartkaam.ui.auth

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import `in`.smartkaam.databinding.ActivityLoginBinding
import `in`.smartkaam.ui.profile.ProfileActivity

class LoginActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLoginBinding
    private var isOtpState = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupListeners()
    }

    private fun setupListeners() {
        // Submit OTP / Phone Auth
        binding.btnSubmitAuth.setOnClickListener {
            val mobile = binding.etMobile.text?.toString()?.trim() ?: ""
            if (mobile.length != 10) {
                Toast.makeText(this, "Enter valid 10-digit mobile number", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            if (!isOtpState) {
                // Send OTP
                isOtpState = true
                binding.tilOtp.visibility = View.VISIBLE
                binding.etOtp.setText("123456") // Mock test OTP
                binding.btnSubmitAuth.text = "Verify & Sign In"
                Toast.makeText(this, "OTP sent: 123456", Toast.LENGTH_SHORT).show()
            } else {
                // Verified -> Navigate to Profile
                startActivity(Intent(this, ProfileActivity::class.java))
                finish()
            }
        }

        // Quick Demo Mason
        binding.btnDemoMason.setOnClickListener {
            val intent = Intent(this, ProfileActivity::class.java)
            intent.putExtra("DEMO_ROLE", "MASON")
            startActivity(intent)
            finish()
        }

        // Quick Demo Customer
        binding.btnDemoCustomer.setOnClickListener {
            val intent = Intent(this, ProfileActivity::class.java)
            intent.putExtra("DEMO_ROLE", "CUSTOMER")
            startActivity(intent)
            finish()
        }

        // Go to Register
        binding.btnGoToRegister.setOnClickListener {
            startActivity(Intent(this, RegisterActivity::class.java))
        }

        // Language toggle
        binding.btnLanguageToggle.setOnClickListener {
            Toast.makeText(this, "Language preference updated", Toast.LENGTH_SHORT).show()
        }
    }
}


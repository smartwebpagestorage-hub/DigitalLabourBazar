package `in`.smartkaam.ui.auth

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import `in`.smartkaam.databinding.ActivityRegisterBinding
import `in`.smartkaam.ui.profile.ProfileActivity

class RegisterActivity : AppCompatActivity() {

    private lateinit var binding: ActivityRegisterBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRegisterBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupListeners()
    }

    private fun setupListeners() {
        binding.btnDetectGpsNative.setOnClickListener {
            Toast.makeText(this, "GPS Location Captured: Faridabad (28.4089, 77.3178)", Toast.LENGTH_SHORT).show()
        }

        binding.btnCompleteRegister.setOnClickListener {
            val name = binding.etFullName.text?.toString()?.trim() ?: ""
            val mobile = binding.etRegMobile.text?.toString()?.trim() ?: ""

            if (name.isEmpty()) {
                Toast.makeText(this, "Please enter your name", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            if (mobile.length != 10) {
                Toast.makeText(this, "Enter valid 10-digit mobile number", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            Toast.makeText(this, "Registration Successful!", Toast.LENGTH_SHORT).show()
            startActivity(Intent(this, ProfileActivity::class.java))
            finish()
        }
    }
}


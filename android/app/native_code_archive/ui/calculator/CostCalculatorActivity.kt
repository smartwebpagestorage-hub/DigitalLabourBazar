package in.smartkaam.ui.calculator

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.RadioGroup
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import in.smartkaam.R
import java.text.NumberFormat
import java.util.Locale

class CostCalculatorActivity : AppCompatActivity() {

    private lateinit var rgCalculationType: RadioGroup
    private lateinit var etRate: EditText
    private lateinit var etWorkers: EditText
    private lateinit var etQuantity: EditText
    private lateinit var btnCalculate: Button
    private lateinit var tvEstimatedTotal: TextView
    private lateinit var tvFormulaBreakdown: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_cost_calculator)

        rgCalculationType = findViewById(R.id.rgCalculationType)
        etRate = findViewById(R.id.etRate)
        etWorkers = findViewById(R.id.etWorkers)
        etQuantity = findViewById(R.id.etQuantity)
        btnCalculate = findViewById(R.id.btnCalculate)
        tvEstimatedTotal = findViewById(R.id.tvEstimatedTotal)
        tvFormulaBreakdown = findViewById(R.id.tvFormulaBreakdown)

        btnCalculate.setOnClickListener {
            performCalculation()
        }

        // Run initial calculation
        performCalculation()
    }

    private fun performCalculation() {
        val rate = etRate.text.toString().toDoubleOrNull() ?: 0.0
        val workers = etWorkers.text.toString().toIntOrNull() ?: 1
        val quantity = etQuantity.text.toString().toDoubleOrNull() ?: 1.0

        val inFormatter = NumberFormat.getCurrencyInstance(Locale("en", "IN"))

        val selectedRadioId = rgCalculationType.checkedRadioButtonId
        when (selectedRadioId) {
            R.id.rbDailyWage -> {
                val total = rate * workers * quantity
                tvEstimatedTotal.text = inFormatter.format(total)
                tvFormulaBreakdown.text = "₹${rate.toInt()} × $workers Workers × ${quantity.toInt()} Days = ${inFormatter.format(total)}"
            }
            R.id.rbHourly -> {
                val total = rate * workers * quantity
                tvEstimatedTotal.text = inFormatter.format(total)
                tvFormulaBreakdown.text = "₹${rate.toInt()} × $workers Workers × ${quantity.toInt()} Hours = ${inFormatter.format(total)}"
            }
            R.id.rbSqFt -> {
                val total = rate * quantity
                tvEstimatedTotal.text = inFormatter.format(total)
                tvFormulaBreakdown.text = "₹${rate.toInt()}/sq ft × ${quantity.toInt()} Sq Ft = ${inFormatter.format(total)}"
            }
            R.id.rbPiece -> {
                val total = rate * quantity
                tvEstimatedTotal.text = inFormatter.format(total)
                tvFormulaBreakdown.text = "₹${rate.toInt()}/pc × ${quantity.toInt()} Pieces = ${inFormatter.format(total)}"
            }
        }
    }
}


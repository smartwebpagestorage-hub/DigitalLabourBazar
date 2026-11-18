package in.smartkaam.ui.boq

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import in.smartkaam.R
import java.text.NumberFormat
import java.util.Locale

class BOQEstimatorActivity : AppCompatActivity() {

    private lateinit var etBoqLength: EditText
    private lateinit var etBoqWidth: EditText
    private lateinit var etBoqFloors: EditText
    private lateinit var btnComputeBOQ: Button
    private lateinit var tvBuiltUpArea: TextView
    private lateinit var tvGrandProjectTotal: TextView
    private lateinit var tvCementBags: TextView
    private lateinit var tvSteelKg: TextView
    private lateinit var tvBricksCount: TextView
    private lateinit var tvSandCft: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_boq_estimator)

        etBoqLength = findViewById(R.id.etBoqLength)
        etBoqWidth = findViewById(R.id.etBoqWidth)
        etBoqFloors = findViewById(R.id.etBoqFloors)
        btnComputeBOQ = findViewById(R.id.btnComputeBOQ)
        tvBuiltUpArea = findViewById(R.id.tvBuiltUpArea)
        tvGrandProjectTotal = findViewById(R.id.tvGrandProjectTotal)
        tvCementBags = findViewById(R.id.tvCementBags)
        tvSteelKg = findViewById(R.id.tvSteelKg)
        tvBricksCount = findViewById(R.id.tvBricksCount)
        tvSandCft = findViewById(R.id.tvSandCft)

        btnComputeBOQ.setOnClickListener {
            recalculateBOQ()
        }

        recalculateBOQ()
    }

    private fun recalculateBOQ() {
        val length = etBoqLength.text.toString().toDoubleOrNull() ?: 30.0
        val width = etBoqWidth.text.toString().toDoubleOrNull() ?: 40.0
        val floors = etBoqFloors.text.toString().toIntOrNull() ?: 2

        val builtUpSqFt = length * width * floors
        val builtUpSqMtr = (builtUpSqFt / 10.7639)

        // Standard Indian construction thumb rules
        val cementBags = Math.round(builtUpSqFt * 0.42 * 1.03) // +3% wastage
        val steelKg = Math.round(builtUpSqFt * 3.8 * 1.04)     // +4% wastage
        val bricksCount = Math.round(builtUpSqFt * 20 * 1.06)  // +6% wastage
        val sandCft = Math.round(builtUpSqFt * 2.0 * 1.05)     // +5% wastage

        // Approximate total cost @ ~₹1,450 per sq ft turnkey construction rate
        val grandTotalCost = builtUpSqFt * 1450.0

        val inFormatter = NumberFormat.getCurrencyInstance(Locale("en", "IN"))

        tvBuiltUpArea.text = "${builtUpSqFt.toInt()} Sq Ft (${String.format("%.1f", builtUpSqMtr)} Sq Mtr)"
        tvGrandProjectTotal.text = "Est. Total Cost: ${inFormatter.format(grandTotalCost)}"
        tvCementBags.text = "${cementBags} Bags"
        tvSteelKg.text = "${steelKg} Kg (${String.format("%.1f", steelKg / 1000.0)} T)"
        tvBricksCount.text = "${bricksCount} Pcs"
        tvSandCft.text = "${sandCft} CFT"
    }
}


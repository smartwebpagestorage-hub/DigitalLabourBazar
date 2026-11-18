package in.smartkaam.ui.materials

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.MaterialProductModel

class MaterialMarketplaceActivity : AppCompatActivity() {

    private lateinit var rvMaterialProducts: RecyclerView
    private lateinit var productAdapter: MaterialProductAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_material_marketplace)

        rvMaterialProducts = findViewById(R.id.rvMaterialProducts)
        rvMaterialProducts.layoutManager = LinearLayoutManager(this)

        val sampleProducts = listOf(
            MaterialProductModel(
                id = "prod_001",
                supplierId = "sup_01",
                supplierName = "Faridabad Building Material Corp",
                supplierPhone = "+919811223344",
                supplierWhatsapp = "919811223344",
                name = "UltraTech Cement OPC 53 Grade",
                nameHi = "अल्ट्राटेक 53 ग्रेड ओपीसी सीमेंट",
                category = "CEMENT",
                brand = "UltraTech",
                specification = "53 Grade Ordinary Portland Cement (IS: 269), High initial strength",
                pricePerUnit = 385.0,
                unit = "Per Bag (50 kg)",
                minOrderQuantity = 25,
                inStock = true
            ),
            MaterialProductModel(
                id = "prod_003",
                supplierId = "sup_01",
                supplierName = "Faridabad Building Material Corp",
                supplierPhone = "+919811223344",
                supplierWhatsapp = "919811223344",
                name = "Tata Tiscon 550D TMT Rebars (12mm)",
                nameHi = "टाटा टिस्कॉन 550D सरिया (टीएमटी)",
                category = "STEEL",
                brand = "Tata Tiscon",
                specification = "Fe 550D Super Ductile Earthquake Resistant Ribbed Bars",
                pricePerUnit = 72.0,
                unit = "Per Kg",
                minOrderQuantity = 500,
                inStock = true
            ),
            MaterialProductModel(
                id = "prod_005",
                supplierId = "sup_04",
                supplierName = "Ballabgarh Sand & Bricks Suppliers",
                supplierPhone = "+919833445566",
                supplierWhatsapp = "919833445566",
                name = "Red Clay Kiln Bricks (Class 1 Avval)",
                nameHi = "लाल भट्ठा ईंट (क्लास 1 अव्वल)",
                category = "BRICKS_BLOCKS",
                brand = "Faridabad Kiln",
                specification = "Standard 9\"x4.25\"x2.75\", ringing metallic sound",
                pricePerUnit = 8200.0,
                unit = "Per 1000 Pcs",
                minOrderQuantity = 2000,
                inStock = true
            ),
            MaterialProductModel(
                id = "prod_008",
                supplierId = "sup_02",
                supplierName = "Shree Ram Tile & Marble World",
                supplierPhone = "+919877665544",
                supplierWhatsapp = "919877665544",
                name = "Kajaria 2x2 Glazed Vitrified Tiles (GVT)",
                nameHi = "कजारिया 2x2 विट्रिफाइड फर्श टाइल्स",
                category = "TILES_MARBLE",
                brand = "Kajaria",
                specification = "600x600 mm, Stain resistant nano-polished",
                pricePerUnit = 54.0,
                unit = "Per Sq Ft",
                minOrderQuantity = 200,
                inStock = true
            )
        )

        productAdapter = MaterialProductAdapter(sampleProducts) { product ->
            val message = "Hello, I want to inquire about ${product.name} (${product.minOrderQuantity} ${product.unit}) for delivery in Faridabad. Direct settlement."
            val intent = Intent(Intent.ACTION_VIEW).apply {
                data = Uri.parse("https://wa.me/${product.supplierWhatsapp}?text=${Uri.encode(message)}")
            }
            startActivity(intent)
        }

        rvMaterialProducts.adapter = productAdapter
    }
}


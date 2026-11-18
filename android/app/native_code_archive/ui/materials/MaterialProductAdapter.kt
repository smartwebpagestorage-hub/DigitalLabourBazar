package in.smartkaam.ui.materials

import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.MaterialProductModel

class MaterialProductAdapter(
    private var products: List<MaterialProductModel>,
    private val onWhatsAppClick: (MaterialProductModel) -> Unit
) : RecyclerView.Adapter<MaterialProductAdapter.ProductViewHolder>() {

    class ProductViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val tvProductBrand: TextView = itemView.findViewById(R.id.tvProductBrand)
        val tvStockStatus: TextView = itemView.findViewById(R.id.tvStockStatus)
        val tvProductName: TextView = itemView.findViewById(R.id.tvProductName)
        val tvProductSpec: TextView = itemView.findViewById(R.id.tvProductSpec)
        val tvProductPrice: TextView = itemView.findViewById(R.id.tvProductPrice)
        val tvMinOrder: TextView = itemView.findViewById(R.id.tvMinOrder)
        val tvSupplierInfo: TextView = itemView.findViewById(R.id.tvSupplierInfo)
        val btnCallSupplier: Button = itemView.findViewById(R.id.btnCallSupplier)
        val btnWhatsAppEnquiry: Button = itemView.findViewById(R.id.btnWhatsAppEnquiry)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ProductViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_material_product_card, parent, false)
        return ProductViewHolder(view)
    }

    override fun onBindViewHolder(holder: ProductViewHolder, position: Int) {
        val product = products[position]
        holder.tvProductBrand.text = product.brand.uppercase()
        holder.tvStockStatus.text = if (product.inStock) "IN STOCK" else "OUT OF STOCK"
        holder.tvProductName.text = product.name
        holder.tvProductSpec.text = product.specification
        holder.tvProductPrice.text = "₹${product.pricePerUnit.toInt()} / ${product.unit}"
        holder.tvMinOrder.text = "Min: ${product.minOrderQuantity}"
        holder.tvSupplierInfo.text = "${product.supplierName} • Faridabad"

        holder.btnCallSupplier.setOnClickListener {
            val intent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:${product.supplierPhone}")
            }
            holder.itemView.context.startActivity(intent)
        }

        holder.btnWhatsAppEnquiry.setOnClickListener {
            onWhatsAppClick(product)
        }
    }

    override fun getItemCount(): Int = products.size

    fun updateData(newProducts: List<MaterialProductModel>) {
        products = newProducts
        notifyDataSetChanged()
    }
}


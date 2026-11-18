package in.smartkaam.data.model

data class BOQMeasurementModel(
    val length: Double = 30.0,
    val width: Double = 40.0,
    val height: Double = 10.0,
    val unit: String = "FEET",
    val floorsCount: Int = 1,
    val builtUpAreaSqFt: Double = 1200.0,
    val wallAreaSqFt: Double = 1190.0
)

data class BOQItemModel(
    val itemNo: Int = 1,
    val description: String = "",
    val category: String = "",
    val quantity: Double = 0.0,
    val unit: String = "",
    val materialRate: Double = 0.0,
    val labourRate: Double = 0.0,
    val itemTotal: Double = 0.0
)

data class MaterialProductModel(
    val id: String = "",
    val supplierId: String = "",
    val supplierName: String = "",
    val supplierPhone: String = "",
    val supplierWhatsapp: String = "",
    val name: String = "",
    val nameHi: String = "",
    val category: String = "CEMENT",
    val brand: String = "",
    val specification: String = "",
    val pricePerUnit: Double = 0.0,
    val unit: String = "Per Bag (50kg)",
    val minOrderQuantity: Int = 20,
    val inStock: Boolean = true
)

data class MaterialSupplierModel(
    val id: String = "",
    val businessName: String = "",
    val ownerName: String = "",
    val phone: String = "",
    val whatsapp: String = "",
    val sector: String = "Sector 24",
    val city: String = "Faridabad",
    val rating: Double = 4.8,
    val verified: Boolean = true
)


package in.smartkaam.ui.monetization

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.BillingCycle
import in.smartkaam.data.model.SubscriptionPlan

class SubscriptionPlanAdapter(
    private val plans: List<SubscriptionPlan>,
    private var cycle: BillingCycle,
    private val onSubscribeClicked: (SubscriptionPlan) -> Unit
) : RecyclerView.Adapter<SubscriptionPlanAdapter.ViewHolder>() {

    fun setBillingCycle(newCycle: BillingCycle) {
        cycle = newCycle
        notifyDataSetChanged()
    }

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvPlanBadge: TextView = view.findViewById(R.id.tvPlanBadge)
        val tvPlanTargetRole: TextView = view.findViewById(R.id.tvPlanTargetRole)
        val tvPlanName: TextView = view.findViewById(R.id.tvPlanName)
        val tvPlanPrice: TextView = view.findViewById(R.id.tvPlanPrice)
        val tvPlanCycle: TextView = view.findViewById(R.id.tvPlanCycle)
        val tvPlanFeatures: TextView = view.findViewById(R.id.tvPlanFeatures)
        val btnSubscribePlan: MaterialButton = view.findViewById(R.id.btnSubscribePlan)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_subscription_plan, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val plan = plans[position]
        holder.tvPlanBadge.text = plan.badge.uppercase()
        holder.tvPlanTargetRole.text = plan.targetRole.name
        holder.tvPlanName.text = plan.name

        val price = if (cycle == BillingCycle.YEARLY) plan.priceYearly else plan.priceMonthly
        holder.tvPlanPrice.text = if (price == 0.0) "₹0" else "₹${price.toInt()}"
        holder.tvPlanCycle.text = if (cycle == BillingCycle.YEARLY) "/year" else "/month"

        holder.tvPlanFeatures.text = plan.features.joinToString("\n") { "• $it" }

        holder.btnSubscribePlan.text = if (price == 0.0) "Activate Free" else "Subscribe Now"
        holder.btnSubscribePlan.setOnClickListener {
            onSubscribeClicked(plan)
        }
    }

    override fun getItemCount(): Int = plans.size
}


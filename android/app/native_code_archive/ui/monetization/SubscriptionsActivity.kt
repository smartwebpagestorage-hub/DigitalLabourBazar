package in.smartkaam.ui.monetization

import android.graphics.Color
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.button.MaterialButton
import in.smartkaam.R
import in.smartkaam.data.model.BillingCycle
import in.smartkaam.data.model.SubscriptionPlan
import in.smartkaam.data.model.SubscriptionTier
import in.smartkaam.data.model.TargetAudience

class SubscriptionsActivity : AppCompatActivity() {

    private lateinit var btnCycleMonthly: MaterialButton
    private lateinit var btnCycleYearly: MaterialButton
    private lateinit var btnBoostProfile: MaterialButton
    private lateinit var rvSubscriptionPlans: RecyclerView

    private var currentCycle: BillingCycle = BillingCycle.MONTHLY

    private val demoPlans = listOf(
        SubscriptionPlan(
            id = "plan_free",
            tier = SubscriptionTier.FREE,
            name = "Free Basic (मुफ्त योजना)",
            targetRole = TargetAudience.WORKER,
            priceMonthly = 0.0,
            priceYearly = 0.0,
            bidsPerMonth = 5,
            features = listOf(
                "5 Job bids/month (Unlimited during launch)",
                "Standard profile in Faridabad",
                "Direct customer phone calls",
                "Daily Haziri & Wage Khata tracking"
            ),
            badge = "Standard"
        ),
        SubscriptionPlan(
            id = "plan_silver",
            tier = SubscriptionTier.SILVER,
            name = "Silver Pro (कारीगर प्रो)",
            targetRole = TargetAudience.WORKER,
            priceMonthly = 299.0,
            priceYearly = 2999.0,
            bidsPerMonth = 30,
            features = listOf(
                "30 Job bids per month",
                "Verified Blue Tick Badge",
                "Top priority in 5 KM GPS search",
                "Instant SMS job alerts"
            ),
            badge = "Pro Worker"
        ),
        SubscriptionPlan(
            id = "plan_gold",
            tier = SubscriptionTier.GOLD,
            name = "Gold Contractor (ठेकेदार दल)",
            targetRole = TargetAudience.CONTRACTOR,
            priceMonthly = 799.0,
            priceYearly = 7999.0,
            bidsPerMonth = -1,
            isPopular = true,
            features = listOf(
                "Unlimited Job Bids across all trades",
                "Top 3 search placement in Faridabad",
                "Direct WhatsApp chat on profile",
                "25-worker crew wage management"
            ),
            badge = "Most Popular"
        ),
        SubscriptionPlan(
            id = "plan_platinum",
            tier = SubscriptionTier.PLATINUM,
            name = "Platinum Business (कंपनी व सप्लायर)",
            targetRole = TargetAudience.ALL,
            priceMonthly = 1999.0,
            priceYearly = 19999.0,
            bidsPerMonth = -1,
            features = listOf(
                "Pan-India & Delhi NCR top ranking",
                "Banner ads on Home & Search",
                "Branded BOQ estimator PDF exports",
                "Dedicated Business Account Manager"
            ),
            badge = "Enterprise"
        )
    )

    private lateinit var adapter: SubscriptionPlanAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_subscriptions)

        btnCycleMonthly = findViewById(R.id.btnCycleMonthly)
        btnCycleYearly = findViewById(R.id.btnCycleYearly)
        btnBoostProfile = findViewById(R.id.btnBoostProfile)
        rvSubscriptionPlans = findViewById(R.id.rvSubscriptionPlans)

        adapter = SubscriptionPlanAdapter(demoPlans, currentCycle) { plan ->
            showSubscribeDialog(plan)
        }

        rvSubscriptionPlans.layoutManager = LinearLayoutManager(this)
        rvSubscriptionPlans.adapter = adapter

        btnCycleMonthly.setOnClickListener {
            currentCycle = BillingCycle.MONTHLY
            btnCycleMonthly.setBackgroundColor(Color.parseColor("#059669"))
            btnCycleYearly.setBackgroundColor(Color.parseColor("#334155"))
            adapter.setBillingCycle(currentCycle)
        }

        btnCycleYearly.setOnClickListener {
            currentCycle = BillingCycle.YEARLY
            btnCycleYearly.setBackgroundColor(Color.parseColor("#059669"))
            btnCycleMonthly.setBackgroundColor(Color.parseColor("#334155"))
            adapter.setBillingCycle(currentCycle)
        }

        btnBoostProfile.setOnClickListener {
            AlertDialog.Builder(this)
                .setTitle("Boost Profile (Featured Listing)")
                .setMessage("Get featured in top 3 search results in Faridabad for 15 days.\n\nLaunch Offer: 100% Free during initial launch phase!")
                .setPositiveButton("Activate Free Boost") { dialog, _ ->
                    dialog.dismiss()
                    Toast.makeText(this, "Profile boosted to Top 3 in Faridabad!", Toast.LENGTH_LONG).show()
                }
                .setNegativeButton("Cancel") { dialog, _ -> dialog.dismiss() }
                .show()
        }
    }

    private fun showSubscribeDialog(plan: SubscriptionPlan) {
        val price = if (currentCycle == BillingCycle.YEARLY) plan.priceYearly else plan.priceMonthly
        AlertDialog.Builder(this)
            .setTitle(plan.name)
            .setMessage("Selected: ${currentCycle.name} billing (${if (price == 0.0) "Free" else "₹${price.toInt()}"})\n\nFaridabad Launch: All plans activated instantly with zero commission!")
            .setPositiveButton("Confirm Activation") { dialog, _ ->
                dialog.dismiss()
                Toast.makeText(this, "${plan.name} activated successfully!", Toast.LENGTH_LONG).show()
            }
            .setNegativeButton("Cancel") { dialog, _ -> dialog.dismiss() }
            .show()
    }
}


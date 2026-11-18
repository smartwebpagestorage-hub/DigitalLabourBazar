package `in`.smartkaam.data.repository

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import `in`.smartkaam.data.model.UserProfile
import `in`.smartkaam.data.model.UserLocation
import `in`.smartkaam.data.model.UserVerification
import kotlinx.coroutines.tasks.await

class AuthRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val firestore: FirebaseFirestore = FirebaseFirestore.getInstance()
) {
    suspend fun getUserProfile(userId: String): UserProfile? {
        val snapshot = firestore.collection("users").document(userId).get().await()
        return snapshot.toObject(UserProfile::class.java)
    }

    suspend fun saveUserProfile(profile: UserProfile): Boolean {
        firestore.collection("users").document(profile.id).set(profile).await()
        return true
    }

    suspend fun updateActiveMode(userId: String, newMode: String): Boolean {
        firestore.collection("users").document(userId)
            .update("activeMode", newMode)
            .await()
        return true
    }

    fun getCurrentUserId(): String? = auth.currentUser?.uid

    fun signOut() {
        auth.signOut()
    }
}


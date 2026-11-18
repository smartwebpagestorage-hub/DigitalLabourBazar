package `in`.smartkaam.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import `in`.smartkaam.data.model.UserProfile
import `in`.smartkaam.data.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class AuthUiState {
    object Idle : AuthUiState()
    object Loading : AuthUiState()
    data class Success(val user: UserProfile) : AuthUiState()
    data class Error(val message: String) : AuthUiState()
}

class AuthViewModel(
    private val repository: AuthRepository = AuthRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow<AuthUiState>(AuthUiState.Idle)
    val uiState: StateFlow<AuthUiState> = _uiState

    fun loadProfile(userId: String) {
        viewModelScope.launch {
            _uiState.value = AuthUiState.Loading
            try {
                val profile = repository.getUserProfile(userId)
                if (profile != null) {
                    _uiState.value = AuthUiState.Success(profile)
                } else {
                    _uiState.value = AuthUiState.Error("Profile not found")
                }
            } catch (e: Exception) {
                _uiState.value = AuthUiState.Error(e.localizedMessage ?: "Unknown error")
            }
        }
    }

    fun toggleMode(currentProfile: UserProfile) {
        val newMode = if (currentProfile.activeMode == "WORKER") "CUSTOMER" else "WORKER"
        viewModelScope.launch {
            try {
                repository.updateActiveMode(currentProfile.id, newMode)
                _uiState.value = AuthUiState.Success(currentProfile.copy(activeMode = newMode))
            } catch (e: Exception) {
                _uiState.value = AuthUiState.Error(e.localizedMessage ?: "Failed to switch mode")
            }
        }
    }
}


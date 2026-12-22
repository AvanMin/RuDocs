---
title: Android Architecture: ViewModel, StateFlow и Lifecycle
category: Kotlin для Android
order: 28
tags: android, ViewModel, StateFlow, viewModelScope, repeatOnLifecycle
---

# Android Architecture: `ViewModel`, `StateFlow` и Lifecycle

В современной Android-архитектуре UI наблюдает за неизменяемым `StateFlow` из `ViewModel` с учётом жизненного цикла (`Lifecycle`).

## Паттерн UDF (Unidirectional Data Flow) в `ViewModel`

```kotlin
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

data class DocsUiState(
    val query: String = "",
    val articles: List<String> = emptyList(),
    val isLoading: Boolean = false
)

class DocsViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(DocsUiState(isLoading = true))
    val uiState: StateFlow<DocsUiState> = _uiState.asStateFlow()

    init {
        loadArticles()
    }

    fun onQueryChange(newQuery: String) {
        _uiState.update { it.copy(query = newQuery) }
    }

    private fun loadArticles() {
        viewModelScope.launch {
            // viewModelScope автоматически отменится при onCleared()
            val items = listOf("Основы", "Корутины", "Compose")
            _uiState.update { it.copy(articles = items, isLoading = false) }
        }
    }
}
```

## Превращение холодного `Flow` в `StateFlow` (`stateIn`)

```kotlin
val filteredState: StateFlow<List<String>> = repo.observeDocs()
    .stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(stopTimeoutMillis = 5_000),
        initialValue = emptyList()
    )
```

> `WhileSubscribed(5_000)` останавливает сбор данных из БД/сети через 5 секунд после сворачивания приложения, но не перезапускает поток при мгновенном повороте экрана.

## Безопасная подписка в `Activity` / `Fragment`

```kotlin
lifecycleScope.launch {
    repeatOnLifecycle(Lifecycle.State.STARTED) {
        viewModel.uiState.collect { state ->
            // Обновление UI только когда экран видим (STARTED)
        }
    }
}
```

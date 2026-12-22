---
title: Jetpack Compose: State, remember и Side Effects
category: Kotlin для Android
order: 29
tags: android, compose, Composable, remember, LaunchedEffect, LazyColumn
---

# Jetpack Compose: `State`, `remember` и Side Effects

**Jetpack Compose** — декларативный UI-фреймворк на Kotlin. UI является функцией состояния: при изменении `State` Compose перерисовывает (рекомпозирует) только нужные компоненты.

## Базовый `@Composable`, `remember` и State Hoisting

```kotlin
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun DocsListScreen(
    articles: List<String>,
    onArticleClick: (String) -> Unit
) {
    var search by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        OutlinedTextField(
            value = search,
            onValueChange = { search = it },
            label = { Text("Поиск по Kotlin") },
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(12.dp))

        val filtered = remember(articles, search) {
            articles.filter { it.contains(search, ignoreCase = true) }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(items = filtered, key = { it }) { title ->
                Card(onClick = { onArticleClick(title) }) {
                    Text(
                        text = title,
                        modifier = Modifier.fillMaxWidth().padding(16.dp)
                    )
                }
            }
        }
    }
}
```

## Подписка на `StateFlow` и Side Effects

```kotlin
@Composable
fun DocsRoute(viewModel: DocsViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()

    // Запустится при первом появлении и при изменении state.query
    LaunchedEffect(state.query) {
        // например, аналитика или прокрутка списка вверх
    }

    DocsListScreen(
        articles = state.articles,
        onArticleClick = { /* навигация */ }
    )
}
```

> В Compose всегда используйте `collectAsStateWithLifecycle()` вместо обычного `collectAsState()`, чтобы автоматически приостанавливать сбор потока в фоне.

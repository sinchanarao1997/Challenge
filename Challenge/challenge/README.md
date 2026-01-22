The project contains a framework, a caching fetch library, and a web application.

1. The framework contains:
* a server
* a client runtime
* an MSW mock server, to allow you to run this project without a network connection.

2. Web application will render a very basic directory of people which will display basic details like name, email, adress, balance, created information.

3. Caching fetch library
* The library provides a simple way to fetch data once and shared the result across multiple React components. while also supporting SSR and client side hydration.
* The library Take care of :
1. Single network request per resource
2. Cached data which can be resused.
3. Supporting server side preloading
4. client side hydration.
5. Manual cache invalidation

* This can be used when the same API data across multiple components preventing duplicate network requests.

Technical Implementation :

1. UseCachingFetch 
This is the hook used by components to fetch the data.
It first checks if data already exists in shared cache, if it does it returns it immediately.
If not triggers a network request and stores the result.
Cache is implemented as module level only one fetch happens even if multiple components use the hook.
works with or without SSR both.

Working:
* Initial render it initializes the local state from shared cache.
* If cached data already exists it skips fetching.
* if a fetch is already in progress it reuses the same promise.
* If no fetch is in progress, it starts a new one.
* Once the fetch resolves, the cache is updated and all consumers get data.

2. PreloadCachingFetch
The function is used on the server to fetch data before rendering the page.
It populates the cache so the server render already has the data.

working:
* Fetches data and stores it in the same shared cache used by the hook.

3. SerializeCache
This converts in-memory cache into a string so it can be embedded in to server-rendered HTML.

working:
* converts cache data in JSON
* Returns a string that can be injected to page.

4. initializeCache
This runs in the browser and restores teh cache using serialized data from server.
working:
* parses the serialized cache string.
* restores module-level cache variables.

5. WipeCache
This clears the entire cache and resets the library to a clean state.


Limitations :
1. Cache is global and not scoped per URL.
2. No cache expiration (TTL) is added.
3. If needed it can be stored in local Storage to span across different sessions.Default session storage can be used.

 





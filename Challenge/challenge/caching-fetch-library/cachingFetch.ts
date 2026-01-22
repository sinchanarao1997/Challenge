// You may edit this file, add new files to support this file,
// and/or add new dependencies to the project as you see fit.
// However, you must not change the surface API presented from this file,
// and you should not need to change any other files in the project to complete the challenge
import React from 'react';

type UseCachingFetch = (url: string) => {
  isLoading: boolean;
  data: unknown;
  error: Error | null;
};

/**
 * 1. Implement a caching fetch hook. The hook should return an object with the following properties:
 * - isLoading: a boolean that is true when the fetch is in progress and false otherwise
 * - data: the data returned from the fetch, or null if the fetch has not completed
 * - error: an error object if the fetch fails, or null if the fetch is successful
 *
 * This hook is called three times on the client:
 *  - 1 in App.tsx
 *  - 2 in Person.tsx
 *  - 3 in Name.tsx
 *
 * Acceptance Criteria:
 * 1. The application at /appWithoutSSRData should properly render, with JavaScript enabled, you should see a list of people.
 * 2. You should only see 1 network request in the browser's network tab when visiting the /appWithoutSSRData route.
 * 3. You have not changed any code outside of this file to achieve this.
 * 4. This file passes a type-check.
 *
 */
let cacheData :unknown = null;
let cacheError : Error|null = null;
let pending : Promise<unknown> | null = null;

export const useCachingFetch: UseCachingFetch = (url : string) => {
  const [data, setData] = React.useState<unknown|null>(cacheData ?? null);
  const [error, setError] = React.useState<Error|null>(cacheError ?? null);
  const [isLoading, setIsLoading] = React.useState<boolean>( ()=>!cacheData);
  const fetchURL = url;

    React.useEffect(()=>{
      if ( cacheData ) {
            return;
        }

      if (!pending) {
        pending = fetch(fetchURL)
          .then(res => {
            if(!res.ok){
              throw new Error ("error occured");
            }
          return res.json()
          })
          .then(res=>{
            cacheData = res;
           // sessionStorage.setItem('CACHE', res);
            return res;
        }).catch ((error)=>{
            cacheError = error;
            throw error;
        });
      } 
        
        pending.then((response)=>{
            setData(response);
            setIsLoading(false);
          })
          .catch ((error)=>{
          setError(error);
          setIsLoading(false);
        });

    },[url]);
  
  return {
    data,
    isLoading,
    error
  };
};


/**
 * 2. Implement a preloading caching fetch function. The function should fetch the data.
 *
 * This function will be called once on the server before any rendering occurs.
 *
 * Any subsequent call to useCachingFetch should result in the returned data being available immediately.
 * Meaning that the page should be completely serverside rendered on /appWithSSRData
 *
 * Acceptance Criteria:
 * 1. The application at /appWithSSRData should properly render, with JavaScript disabled, you should see a list of people.
 * 2. You have not changed any code outside of this file to achieve this.
 * 3. This file passes a type-check.
 *
 */


export const preloadCachingFetch = async (url: string): Promise<void> => {
  if (cacheData || cacheError){
    return;
  }
  if(pending){
    await pending;
    return;
  }
   pending = fetch (url)
        .then(res => {
          if(!res.ok){
            throw new Error ("error occured");
          }
        return res.json();
        })
        .then(res=>{
          cacheData = res;
          pending = null;
      }).catch ((error)=>{
          cacheError = error;
          pending = null;
          throw error;
      });
      await pending;
};

/**
 * 3.1 Implement a serializeCache function that serializes the cache to a string.
 * 3.2 Implement an initializeCache function that initializes the cache from a serialized cache string.
 *
 * Together, these two functions will help the framework transfer your cache to the browser.
 *
 * The framework will call `serializeCache` on the server to serialize the cache to a string and inject it into the dom.
 * The framework will then call `initializeCache` on the browser with the serialized cache string to initialize the cache.
 *
 * Acceptance Criteria:
 * 1. The application at /appWithSSRData should properly render, with JavaScript enabled, you should see a list of people.
 * 2. You should not see any network calls to the people API when visiting the /appWithSSRData route.
 * 3. You have not changed any code outside of this file to achieve this.
 * 4. This file passes a type-check.
 *
 */

export const serializeCache = (): string => {
  return JSON.stringify({
    data : cacheData,
    error: cacheError ? cacheError.message : null,
  })
}

export const initializeCache = (serializedCache: string): void => {
if (!serializedCache){
  return;
}
try{
  const updated = JSON.parse(serializedCache);
  cacheData = updated.data ?? null;
  cacheError = updated.error ? new Error (updated.error) : null;
}catch{
  cacheData = null;
  cacheError = null;
}

};

export const wipeCache = (): void => {
  cacheData = null;
  cacheError = null;
  pending = null;
//  sessionStorage.removeItem('CACHE');
};

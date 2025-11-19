use framework "Foundation"
use scripting additions

-- Get current timestamp
set todaysDate to do shell script "date +\"%Y-%m-%d %H:%M:%S\""

-- Use Objective-C objects for proper JSON serialization
set ca to current application
set tabsArray to ca's NSMutableArray's alloc()'s init()

tell application "Safari"
	set windowCount to count of (windows whose visible is true)

	repeat with x from 1 to windowCount
		set tabCount to number of tabs in window x

		repeat with y from 1 to tabCount
			set tabName to name of tab y of window x
			set tabURL to (URL of tab y of window x) as text

			-- Create tab dictionary using NSMutableDictionary
			set tabDict to ca's NSMutableDictionary's alloc()'s init()
			tabDict's setObject:x forKey:"windowNum"
			tabDict's setObject:y forKey:"tabNum"
			tabDict's setObject:tabName forKey:"title"
			tabDict's setObject:tabURL forKey:"url"

			-- Add to array
			tabsArray's addObject:tabDict
		end repeat
	end repeat
end tell

-- Create root object
set rootDict to ca's NSMutableDictionary's alloc()'s init()
rootDict's setObject:todaysDate forKey:"timestamp"
rootDict's setObject:tabsArray forKey:"tabs"

-- Convert to JSON
set jsonDataObj to ca's NSJSONSerialization's dataWithJSONObject:rootDict options:1 |error|:(missing value)
set jsonString to ca's NSString's alloc()'s initWithData:jsonDataObj encoding:(ca's NSUTF8StringEncoding)

return jsonString as text

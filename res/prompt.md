当前目录是一个基于TypeScript 实现的Visual Code 插件，但现在存在bug,Visual Code 安装插件后，激活插件，界面一直都是加载中，插件功能不可用，你的任务是修复bug,保证这些功能可用。原始需求是💅 CSS-in-JS libs which supports template literal
(styled-components, emotion, linaria)

🎨 CSS rules from .css files

🌈 CSS rules from .scss files

🌏 CSS rules from .html files - these must be in a <style> tag and the style tag must be within the <head> tag

🌛 CSS rules from component.ts Angular component files that have inline styles within the @Component({ styles:[``] }) decorator

🌟 CSS rules from .vue files that have a <style> tag in the root of the file

💍 CSS rules from .svelte files that have a <style> tag in the root of the file
require 'cgi'

site = File.expand_path(ARGV.fetch(0) { abort 'usage: ruby scripts/check_site.rb SITE_DIRECTORY' })
required = %w[index.html ulfgar-bot/index.html 404.html assets/app.js assets/legacy-reference.js assets/styles.css data/commands.json data/features.json]
missing = required.reject { |path| File.file?(File.join(site, path)) }
abort "Missing static site files: #{missing.join(', ')}" unless missing.empty?

html_files = Dir[File.join(site, '**/*.html')]
errors = html_files.flat_map do |html_file|
  contents = File.read(html_file)
  contents.scan(/(?:href|src)="([^"]+)"/).flatten.filter_map do |reference|
    next if reference.start_with?('http:', 'https:', 'mailto:')

    decoded = CGI.unescapeHTML(reference)
    path, fragment = decoded.split('#', 2)
    path = path.split('?', 2).first.to_s
    target = path.empty? ? html_file : File.expand_path(path.sub(%r{/$}, '/index.html'), File.dirname(html_file))
    next "#{html_file}: missing #{reference}" unless File.file?(target)
    next unless fragment && File.extname(target) == '.html'

    "#{html_file}: missing anchor #{reference}" unless File.read(target).scan(/\bid="([^"]+)"/).flatten.include?(fragment)
  end
end

abort errors.join("\n") unless errors.empty?
puts "Checked #{html_files.length} HTML files in #{site}"

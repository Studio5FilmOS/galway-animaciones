<?php
/**
 * Plugin Name: Galway Animaciones Inmersivas
 * Description: Motor ligero de animaciones inmersivas (Lenis Smooth Scroll, GSAP ScrollTrigger, acordeón de pilares, menú overlay y entorno submarino) 100% compatible con Elementor Gratuito y Astra.
 * Version: 2.30.1
 * Author: Studio 5 - Jesse Añazco
 * License: GPL-2.0+
 * Text Domain: galway-animaciones
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GALWAY_ANIM_VERSION', '2.30.1' );
define( 'GALWAY_ANIM_URL', plugin_dir_url( __FILE__ ) );
define( 'GALWAY_ANIM_TPL_HEADER_ID', 782 );
define( 'GALWAY_ANIM_TPL_BOTTOM_ID', 784 );
define( 'GALWAY_ANIM_TPL_MENU_ID', 786 );

/**
 * Comprueba si estamos dentro del editor o vista previa de Elementor.
 */
function galway_anim_is_elementor_editor() {
	if ( isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return true;
	}

	if ( did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' ) ) {
		$elementor = \Elementor\Plugin::$instance;
		if ( isset( $elementor->editor ) && $elementor->editor->is_edit_mode() ) {
			return true;
		}
		if ( isset( $elementor->preview ) && $elementor->preview->is_preview_mode() ) {
			return true;
		}
	}

	return false;
}

/**
 * Encola estilos y scripts solo en el frontend público.
 */
function galway_anim_enqueue_assets() {
	if ( is_admin() ) {
		return;
	}

	if ( galway_anim_is_elementor_editor() ) {
		wp_enqueue_style(
			'galway-editor-templates-css',
			GALWAY_ANIM_URL . 'assets/css/galway-editor-templates.css',
			array(),
			GALWAY_ANIM_VERSION
		);
		$h_id = intval( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) );
		$b_id = intval( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) );
		$m_id = intval( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) );
		$selectors = array();
		foreach ( array( $h_id, $b_id, $m_id ) as $tid ) {
			if ( $tid > 0 ) {
				$selectors[] = 'body.elementor-editor-active .elementor-' . $tid;
			}
		}
		if ( ! empty( $selectors ) ) {
			wp_add_inline_style(
				'galway-editor-templates-css',
				implode( ', ', $selectors ) . ' { background: #063B59 !important; min-height: 100vh; padding: 36px 28px !important; box-sizing: border-box; }'
			);
		}
		return;
	}

	// CSS principal del plugin.
	wp_enqueue_style(
		'galway-animations-css',
		GALWAY_ANIM_URL . 'assets/css/galway-animations.css',
		array(),
		GALWAY_ANIM_VERSION
	);

	// Encolar CSS generado por Elementor para las plantillas globales en <head>.
	if ( ! is_singular( 'elementor_library' ) && class_exists( '\Elementor\Core\Files\CSS\Post' ) ) {
		foreach (
			array(
				absint( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) ),
				absint( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) ),
				absint( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) ),
			) as $tpl_id
		) {
			if ( $tpl_id > 0 && 'publish' === get_post_status( $tpl_id ) ) {
				\Elementor\Core\Files\CSS\Post::create( $tpl_id )->enqueue();
			}
		}
	}

	// Lenis Smooth Scroll.
	wp_enqueue_script(
		'lenis-smooth-scroll',
		'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js',
		array(),
		'1.1.18',
		true
	);

	// GSAP Core + ScrollTrigger.
	wp_enqueue_script(
		'gsap-core',
		'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
		array(),
		'3.12.5',
		true
	);

	wp_enqueue_script(
		'gsap-scrolltrigger',
		'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js',
		array( 'gsap-core' ),
		'3.12.5',
		true
	);

	// Script de animaciones inmersivas de Galway.
	wp_enqueue_script(
		'galway-animations-js',
		GALWAY_ANIM_URL . 'assets/js/galway-animations.js',
		array( 'lenis-smooth-scroll', 'gsap-core', 'gsap-scrolltrigger' ),
		GALWAY_ANIM_VERSION,
		true
	);

	$islands_svg_path = plugin_dir_path( __FILE__ ) . 'assets/img/galapagos-islands-map.svg';
	$islands_map_svg  = '';
	$req_uri          = isset( $_SERVER['REQUEST_URI'] ) ? strtolower( (string) wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
	if ( false !== strpos( $req_uri, 'islands' ) && file_exists( $islands_svg_path ) ) {
		$islands_map_svg = (string) file_get_contents( $islands_svg_path );
	}

	wp_localize_script(
		'galway-animations-js',
		'galwayAnimConfig',
		array(
			'ajaxUrl'         => admin_url( 'admin-ajax.php' ),
			'nonce'           => wp_create_nonce( 'galway_quiz_nonce' ),
			'audioSuperficie' => esc_url( get_option( 'galway_audio_superficie', '' ) ),
			'audioSubmarino'  => esc_url( get_option( 'galway_audio_submarino', '' ) ),
			'audioVolume'     => max( 0, min( 1, intval( get_option( 'galway_audio_volume', 45 ) ) / 100 ) ),
			'islandsSvgUrl'   => esc_url( GALWAY_ANIM_URL . 'assets/img/galapagos-islands-map.svg?ver=' . GALWAY_ANIM_VERSION ),
			'islandsMapSvg'   => $islands_map_svg,
			'wetravelUrl'     => esc_url( get_option( 'galway_wetravel_url', '' ) ),
			'wetravelEmbed'   => (string) get_option( 'galway_wetravel_embed', '' ),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'galway_anim_enqueue_assets', 99 );

/**
 * Agrega clase identificadora al body en el frontend.
 */
function galway_anim_body_class( $classes ) {
	if ( ! is_admin() && ! galway_anim_is_elementor_editor() && ! is_singular( 'elementor_library' ) ) {
		$classes[] = 'galway-anim-enabled';
		$classes[] = 'has-gw-fixed-footer';
	}
	return $classes;
}
add_filter( 'body_class', 'galway_anim_body_class' );

/**
 * Auto-actualizador nativo desde GitHub Releases (Studio5FilmOS/galway-animaciones).
 */
define( 'GALWAY_ANIM_GH_REPO', 'Studio5FilmOS/galway-animaciones' );

function galway_anim_get_latest_release() {
	global $pagenow;
	$cache_key = 'galway_anim_gh_release';
	if ( is_admin() && ( isset( $_GET['force-check'] ) || isset( $_GET['gw-check-update'] ) || 'plugins.php' === $pagenow || 'update-core.php' === $pagenow ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		delete_transient( $cache_key );
	}
	$cached = get_transient( $cache_key );
	if ( false !== $cached ) {
		return is_array( $cached ) ? $cached : null;
	}

	$response = wp_remote_get(
		'https://api.github.com/repos/' . GALWAY_ANIM_GH_REPO . '/releases/latest',
		array(
			'timeout' => 10,
			'headers' => array(
				'Accept'     => 'application/vnd.github.v3+json',
				'User-Agent' => 'WordPress-Galway-Animaciones/' . GALWAY_ANIM_VERSION,
			),
		)
	);

	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		set_transient( $cache_key, 'none', 5 * MINUTE_IN_SECONDS );
		return null;
	}

	$body = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( empty( $body['tag_name'] ) ) {
		set_transient( $cache_key, 'none', 5 * MINUTE_IN_SECONDS );
		return null;
	}

	$version = ltrim( $body['tag_name'], 'vV' );
	$zip_url = '';
	if ( ! empty( $body['assets'] ) && is_array( $body['assets'] ) ) {
		foreach ( $body['assets'] as $asset ) {
			if ( ! empty( $asset['browser_download_url'] ) && '.zip' === substr( $asset['name'], -4 ) ) {
				$zip_url = $asset['browser_download_url'];
				break;
			}
		}
	}

	if ( empty( $zip_url ) ) {
		set_transient( $cache_key, 'none', 5 * MINUTE_IN_SECONDS );
		return null;
	}

	$release = array(
		'version' => $version,
		'zip_url' => $zip_url,
		'notes'   => ! empty( $body['body'] ) ? $body['body'] : 'Actualización de Galway Animaciones Inmersivas.',
	);

	set_transient( $cache_key, $release, 5 * MINUTE_IN_SECONDS );
	return $release;
}

function galway_anim_check_update( $transient ) {
	if ( ! is_object( $transient ) ) {
		return $transient;
	}

	$release = galway_anim_get_latest_release();
	if ( $release && version_compare( GALWAY_ANIM_VERSION, $release['version'], '<' ) ) {
		$plugin_slug = plugin_basename( __FILE__ );
		$transient->response[ $plugin_slug ] = (object) array(
			'slug'        => 'galway-animaciones',
			'plugin'      => $plugin_slug,
			'new_version' => $release['version'],
			'url'         => 'https://github.com/' . GALWAY_ANIM_GH_REPO,
			'package'     => $release['zip_url'],
		);
	}

	return $transient;
}
add_filter( 'pre_set_site_transient_update_plugins', 'galway_anim_check_update' );

function galway_anim_handle_manual_check() {
	if ( is_admin() && isset( $_GET['gw-check-update'] ) && current_user_can( 'update_plugins' ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		delete_transient( 'galway_anim_gh_release' );
		delete_site_transient( 'update_plugins' );
		wp_update_plugins();
		wp_safe_redirect( admin_url( 'plugins.php' ) );
		exit;
	}
}
add_action( 'admin_init', 'galway_anim_handle_manual_check' );

function galway_anim_action_links( $links ) {
	$url     = admin_url( 'plugins.php?gw-check-update=1' );
	$links[] = '<a href="' . esc_url( $url ) . '">Buscar actualización</a>';
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'galway_anim_action_links' );

function galway_anim_plugin_info( $res, $action, $args ) {
	if ( 'plugin_information' !== $action || empty( $args->slug ) || 'galway-animaciones' !== $args->slug ) {
		return $res;
	}

	$release = galway_anim_get_latest_release();
	if ( ! $release ) {
		return $res;
	}

	return (object) array(
		'name'          => 'Galway Animaciones Inmersivas',
		'slug'          => 'galway-animaciones',
		'version'       => $release['version'],
		'author'        => 'Studio 5 - Jesse Añazco',
		'homepage'      => 'https://github.com/' . GALWAY_ANIM_GH_REPO,
		'download_link' => $release['zip_url'],
		'sections'      => array(
			'description' => 'Motor de animaciones inmersivas para Elementor y Astra.',
			'changelog'   => nl2br( esc_html( $release['notes'] ) ),
		),
	);
}
add_filter( 'plugins_api', 'galway_anim_plugin_info', 10, 3 );

/**
 * Habilita actualización automática en segundo plano para este plugin.
 */
function galway_anim_auto_update( $update, $item ) {
	if ( isset( $item->plugin ) && plugin_basename( __FILE__ ) === $item->plugin ) {
		return true;
	}
	return $update;
}
add_filter( 'auto_update_plugin', 'galway_anim_auto_update', 10, 2 );

/**
 * Retorna listado completo de países para el selector con buscador de Plan Your Trip.
 */
function galway_anim_get_countries() {
	return array(
		'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia',
		'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus',
		'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil',
		'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon', 'Canada',
		'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo (Congo-Brazzaville)',
		'Costa Rica', "Côte d'Ivoire", 'Croatia', 'Cuba', 'Cyprus', 'Czechia', 'Democratic Republic of the Congo',
		'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador',
		'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Fiji', 'Finland', 'France',
		'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea',
		'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran',
		'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati',
		'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein',
		'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta',
		'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia',
		'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands',
		'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman',
		'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines',
		'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia',
		'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia',
		'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands',
		'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname',
		'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste',
		'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda',
		'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
		'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe',
	);
}

/**
 * Shortcode [galway_trip_quiz] - Formulario completo de 3 pasos estilo Galway.
 */
function galway_anim_trip_quiz_shortcode() {
	$current_year = max( 2026, intval( wp_date( 'Y' ) ) );
	$years        = range( $current_year, $current_year + 3 );
	$months       = array(
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December',
	);
	$countries    = galway_anim_get_countries();
	$privacy_url  = 'https://www.galway.com.ec/privacy-policy-2/';

	ob_start();
	?>
	<div class="gw-quiz-wrap">
		<div class="gw-quiz-intro">
			<p class="gw-quiz-tagline">Let&#8217;s create a journey that&#8217;s uniquely yours.</p>
			<p class="gw-quiz-subcopy">Discover Ecuador and the Galápagos Islands through thoughtfully designed journeys, authentic encounters and experiences tailored to your interests.</p>
		</div>

		<div class="gw-quiz-stepper" role="tablist" aria-label="Trip planning steps">
			<button type="button" class="gw-step-tab is-active" data-gw-step-tab="1" role="tab" aria-selected="true">
				<span class="gw-step-num">01</span>
				<span class="gw-step-name">DESTINATION &amp; STYLE</span>
			</button>
			<button type="button" class="gw-step-tab" data-gw-step-tab="2" role="tab" aria-selected="false">
				<span class="gw-step-num">02</span>
				<span class="gw-step-name">TRIP DETAILS</span>
			</button>
			<button type="button" class="gw-step-tab" data-gw-step-tab="3" role="tab" aria-selected="false">
				<span class="gw-step-num">03</span>
				<span class="gw-step-name">CONTACT</span>
			</button>
		</div>

		<form class="gw-quiz-form" method="post" action="" novalidate>
			<div class="gw-quiz-body" data-lenis-prevent>
				<!-- STEP 01: DESTINATION & TRAVEL STYLE -->
				<div class="gw-quiz-step is-active" data-gw-step="1">
					<div class="gw-step-header">
						<span class="gw-step-eyebrow">STEP 01</span>
						<h3 class="gw-step-heading">Destination &amp; Travel Style</h3>
						<p class="gw-step-lead">Where would you like your journey to take you?</p>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">1. Which destinations would you like to explore? <span class="gw-quiz-hint">Select all that apply.</span></p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-check"><input type="checkbox" name="destinations[]" value="Galápagos Islands" data-gw-dest="galapagos"><span>Galápagos Islands</span></label>
							<label class="gw-check"><input type="checkbox" name="destinations[]" value="Mainland Ecuador" data-gw-dest="mainland"><span>Mainland Ecuador</span></label>
							<label class="gw-check gw-check-full"><input type="checkbox" name="destinations[]" value="I'm open to recommendations."><span>I&#8217;m open to recommendations.</span></label>
						</div>
					</div>

					<div class="gw-quiz-cond" data-gw-cond="mainland" hidden>
						<div class="gw-quiz-group gw-cond-inner">
							<p class="gw-cond-tag">IF MAINLAND ECUADOR IS SELECTED</p>
							<p class="gw-quiz-label">1A. Which places would you love to discover in Mainland Ecuador? <span class="gw-quiz-hint">Select all that apply.</span></p>
							<div class="gw-quiz-options gw-quiz-options-grid">
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="Quito"><span>Quito</span></label>
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="Cuenca"><span>Cuenca</span></label>
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="Otavalo"><span>Otavalo</span></label>
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="Mindo"><span>Mindo</span></label>
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="Papallacta"><span>Papallacta</span></label>
								<label class="gw-check"><input type="checkbox" name="mainland_places[]" value="The Ecuadorian Amazon"><span>The Ecuadorian Amazon</span></label>
								<label class="gw-check gw-check-full"><input type="checkbox" name="mainland_places[]" value="I'd love your recommendations."><span>I&#8217;d love your recommendations.</span></label>
							</div>
						</div>
					</div>

					<div class="gw-quiz-cond" data-gw-cond="galapagos" hidden>
						<div class="gw-quiz-group gw-cond-inner">
							<p class="gw-cond-tag">IF GALÁPAGOS ISLANDS IS SELECTED</p>
							<p class="gw-quiz-label">1B. How would you prefer to explore the Galápagos Islands?</p>
							<div class="gw-quiz-options gw-quiz-options-grid">
								<label class="gw-radio"><input type="radio" name="galapagos_style" value="Expedition Cruise"><span>Expedition Cruise</span></label>
								<label class="gw-radio"><input type="radio" name="galapagos_style" value="Island-Based Exploration"><span>Island-Based Exploration</span></label>
								<label class="gw-radio"><input type="radio" name="galapagos_style" value="A Combination of Both"><span>A Combination of Both</span></label>
								<label class="gw-radio"><input type="radio" name="galapagos_style" value="Open to Recommendations"><span>Open to Recommendations</span></label>
							</div>

							<p class="gw-quiz-label gw-mt-label">1C. Which Galápagos experiences interest you most? <span class="gw-quiz-hint">Select all that apply.</span></p>
							<div class="gw-quiz-options gw-quiz-options-grid">
								<label class="gw-check"><input type="checkbox" name="galapagos_experiences[]" value="Snorkelling &amp; Marine Life"><span>Snorkelling &amp; Marine Life</span></label>
								<label class="gw-check"><input type="checkbox" name="galapagos_experiences[]" value="Wildlife Encounters"><span>Wildlife Encounters</span></label>
								<label class="gw-check"><input type="checkbox" name="galapagos_experiences[]" value="Hiking &amp; Nature Walks"><span>Hiking &amp; Nature Walks</span></label>
								<label class="gw-check"><input type="checkbox" name="galapagos_experiences[]" value="Scuba Diving"><span>Scuba Diving</span></label>
								<label class="gw-check"><input type="checkbox" name="galapagos_experiences[]" value="Photography"><span>Photography</span></label>
							</div>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">2. What experiences interest you most? <span class="gw-quiz-hint">Select all that apply.</span></p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Nature &amp; Wildlife"><span>Nature &amp; Wildlife</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Local Culture &amp; Traditions"><span>Local Culture &amp; Traditions</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Adventure &amp; Outdoor Activities"><span>Adventure &amp; Outdoor Activities</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Food &amp; Gastronomy"><span>Food &amp; Gastronomy</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="History &amp; Heritage"><span>History &amp; Heritage</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Scenic Landscapes"><span>Scenic Landscapes</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Off-the-Beaten-Path Experiences"><span>Off-the-Beaten-Path Experiences</span></label>
							<label class="gw-check"><input type="checkbox" name="experiences[]" value="Relaxation &amp; Wellness"><span>Relaxation &amp; Wellness</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">3. Are you celebrating a special occasion?</p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-radio"><input type="radio" name="special_occasion" value="Honeymoon"><span>Honeymoon</span></label>
							<label class="gw-radio"><input type="radio" name="special_occasion" value="Anniversary"><span>Anniversary</span></label>
							<label class="gw-radio"><input type="radio" name="special_occasion" value="Birthday"><span>Birthday</span></label>
							<label class="gw-radio"><input type="radio" name="special_occasion" value="Family Celebration"><span>Family Celebration</span></label>
							<label class="gw-radio"><input type="radio" name="special_occasion" value="Other"><span>Other</span></label>
							<label class="gw-radio"><input type="radio" name="special_occasion" value="No Special Occasion"><span>No Special Occasion</span></label>
						</div>
					</div>
				</div>

				<!-- STEP 02: TRIP DETAILS -->
				<div class="gw-quiz-step" data-gw-step="2" hidden>
					<div class="gw-step-header">
						<span class="gw-step-eyebrow">STEP 02</span>
						<h3 class="gw-step-heading">Trip Details</h3>
						<p class="gw-step-lead">Let&#8217;s make your travel plans come to life.</p>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">4. When are you planning to travel?</p>
						<div class="gw-quiz-row-2">
							<div class="gw-field">
								<label class="gw-field-label" for="gw_pref_month">Preferred Month</label>
								<select id="gw_pref_month" name="preferred_month" class="gw-quiz-select">
									<option value="">Select month...</option>
									<?php foreach ( $months as $m ) : ?>
										<option value="<?php echo esc_attr( $m ); ?>"><?php echo esc_html( $m ); ?></option>
									<?php endforeach; ?>
									<option value="Flexible / Not sure yet">Flexible / Not sure yet</option>
								</select>
							</div>
							<div class="gw-field">
								<label class="gw-field-label" for="gw_pref_year">Preferred Year</label>
								<select id="gw_pref_year" name="preferred_year" class="gw-quiz-select">
									<option value="">Select year...</option>
									<?php foreach ( $years as $y ) : ?>
										<option value="<?php echo esc_attr( (string) $y ); ?>"><?php echo esc_html( (string) $y ); ?></option>
									<?php endforeach; ?>
									<option value="Flexible / Not sure yet">Flexible / Not sure yet</option>
								</select>
							</div>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">5. Are your travel dates flexible?</p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-radio"><input type="radio" name="dates_flexible" value="Yes, by a few days"><span>Yes, by a few days</span></label>
							<label class="gw-radio"><input type="radio" name="dates_flexible" value="Yes, by a few weeks"><span>Yes, by a few weeks</span></label>
							<label class="gw-radio"><input type="radio" name="dates_flexible" value="My dates are fixed"><span>My dates are fixed</span></label>
							<label class="gw-radio"><input type="radio" name="dates_flexible" value="I'm still deciding"><span>I&#8217;m still deciding</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">6. How long would you like your journey to be?</p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-radio"><input type="radio" name="trip_duration" value="Up to 5 days"><span>Up to 5 days</span></label>
							<label class="gw-radio"><input type="radio" name="trip_duration" value="6–9 days"><span>6–9 days</span></label>
							<label class="gw-radio"><input type="radio" name="trip_duration" value="10–14 days"><span>10–14 days</span></label>
							<label class="gw-radio"><input type="radio" name="trip_duration" value="15 days or more"><span>15 days or more</span></label>
							<label class="gw-radio"><input type="radio" name="trip_duration" value="Not sure yet"><span>Not sure yet</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">7. How many people will be travelling?</p>
						<div class="gw-quiz-row-2">
							<div class="gw-field">
								<label class="gw-field-label" for="gw_num_adults">Number of Adults</label>
								<input type="number" id="gw_num_adults" name="num_adults" class="gw-quiz-input" min="1" max="99" value="2" placeholder="2">
							</div>
							<div class="gw-field">
								<label class="gw-field-label" for="gw_num_children">Number of Children</label>
								<input type="number" id="gw_num_children" name="num_children" class="gw-quiz-input" min="0" max="99" value="0" placeholder="0">
							</div>
						</div>
						<div class="gw-quiz-cond gw-mt-field" data-gw-cond="children" hidden>
							<div class="gw-field">
								<label class="gw-field-label" for="gw_children_ages">If travelling with children, please indicate their ages:</label>
								<input type="text" id="gw_children_ages" name="children_ages" class="gw-quiz-input" placeholder="e.g. 7 and 11 years old">
							</div>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">8. Who will be travelling with you?</p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-radio"><input type="radio" name="travel_party" value="Solo"><span>Solo</span></label>
							<label class="gw-radio"><input type="radio" name="travel_party" value="As a Couple"><span>As a Couple</span></label>
							<label class="gw-radio"><input type="radio" name="travel_party" value="With Family"><span>With Family</span></label>
							<label class="gw-radio"><input type="radio" name="travel_party" value="With Friends"><span>With Friends</span></label>
							<label class="gw-radio"><input type="radio" name="travel_party" value="Private Group"><span>Private Group</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">9. What type of accommodation do you prefer? <span class="gw-quiz-hint">Select all that apply.</span></p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="Boutique Hotels"><span>Boutique Hotels</span></label>
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="Luxury Hotels"><span>Luxury Hotels</span></label>
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="Eco-Lodges &amp; Nature Lodges"><span>Eco-Lodges &amp; Nature Lodges</span></label>
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="Historic Haciendas"><span>Historic Haciendas</span></label>
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="Expedition Cruises"><span>Expedition Cruises</span></label>
							<label class="gw-check"><input type="checkbox" name="accommodation[]" value="A Combination of Styles"><span>A Combination of Styles</span></label>
							<label class="gw-check gw-check-full"><input type="checkbox" name="accommodation[]" value="Open to Recommendations"><span>Open to Recommendations</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">10. What is your preferred travel pace?</p>
						<div class="gw-quiz-options">
							<label class="gw-radio"><input type="radio" name="travel_pace" value="Relaxed &amp; Unhurried"><span>Relaxed &amp; Unhurried</span></label>
							<label class="gw-radio"><input type="radio" name="travel_pace" value="A Balance of Exploration and Leisure"><span>A Balance of Exploration and Leisure</span></label>
							<label class="gw-radio"><input type="radio" name="travel_pace" value="Active &amp; Adventurous"><span>Active &amp; Adventurous</span></label>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">11. What is your estimated total trip budget per person (USD), excluding international flights?</p>
						<div class="gw-field">
							<label class="gw-field-label" for="gw_budget_usd">Approximate budget (USD)</label>
							<input type="number" id="gw_budget_usd" name="budget_usd" class="gw-quiz-input" min="0" step="100" placeholder="e.g. 5000">
						</div>
						<label class="gw-check gw-mt-field"><input type="checkbox" name="budget_guidance" value="1" id="gw_budget_guidance"><span>I&#8217;m not sure yet. I&#8217;d appreciate your guidance.</span></label>
					</div>

					<div class="gw-quiz-group">
						<label class="gw-quiz-label" for="gw_special_dream">12. What would make this journey truly special for you?</label>
						<p class="gw-quiz-helper">Tell us about experiences you&#8217;ve always dreamed of, places you&#8217;d love to visit or anything you&#8217;d like us to consider.</p>
						<textarea id="gw_special_dream" name="special_dream" class="gw-quiz-textarea" rows="3" placeholder="Share your ideas and wishlist..."></textarea>
					</div>

					<div class="gw-quiz-group">
						<label class="gw-quiz-label" for="gw_special_notes">13. Is there anything else we should know about your preferences or requirements?</label>
						<p class="gw-quiz-helper">Special requests, dietary preferences, accessibility needs or other considerations.</p>
						<textarea id="gw_special_notes" name="special_notes" class="gw-quiz-textarea" rows="3" placeholder="Dietary needs, mobility considerations, rooming preferences..."></textarea>
					</div>
				</div>

				<!-- STEP 03: CONTACT INFORMATION -->
				<div class="gw-quiz-step" data-gw-step="3" hidden>
					<div class="gw-step-header">
						<span class="gw-step-eyebrow">STEP 03</span>
						<h3 class="gw-step-heading">Contact Information</h3>
						<p class="gw-step-lead">Let&#8217;s get to know you. Our travel specialists will be in touch.</p>
					</div>

					<div class="gw-quiz-row-2">
						<div class="gw-field">
							<label class="gw-quiz-label" for="gw_first_name">14. First Name <span class="gw-req">*</span></label>
							<input type="text" id="gw_first_name" name="first_name" class="gw-quiz-input" autocomplete="given-name" required>
						</div>
						<div class="gw-field">
							<label class="gw-quiz-label" for="gw_last_name">15. Last Name <span class="gw-req">*</span></label>
							<input type="text" id="gw_last_name" name="last_name" class="gw-quiz-input" autocomplete="family-name" required>
						</div>
					</div>

					<div class="gw-quiz-group">
						<label class="gw-quiz-label" for="gw_traveler_email">16. Email Address <span class="gw-req">*</span></label>
						<input type="email" id="gw_traveler_email" name="traveler_email" class="gw-quiz-input" autocomplete="email" placeholder="name@example.com" required>
					</div>

					<div class="gw-quiz-group">
						<label class="gw-quiz-label" for="gw_phone_whatsapp">17. Phone / WhatsApp</label>
						<p class="gw-quiz-helper">Please include your country code.</p>
						<input type="tel" id="gw_phone_whatsapp" name="phone_whatsapp" class="gw-quiz-input" autocomplete="tel" placeholder="e.g. +1 555 123 4567">
					</div>

					<div class="gw-quiz-group">
						<label class="gw-quiz-label" for="gw_country_search">18. Country of Residence <span class="gw-req">*</span></label>
						<div class="gw-country-picker" data-gw-country-picker>
							<input type="text" id="gw_country_search" class="gw-quiz-input gw-country-search" placeholder="Search and select your country..." autocomplete="off" aria-autocomplete="list" aria-expanded="false">
							<select id="gw_country_select" name="country" class="gw-quiz-select gw-country-native" required aria-hidden="true" tabindex="-1">
								<option value="">Select country...</option>
								<?php foreach ( $countries as $country_name ) : ?>
									<option value="<?php echo esc_attr( $country_name ); ?>"><?php echo esc_html( $country_name ); ?></option>
								<?php endforeach; ?>
							</select>
							<div class="gw-country-dropdown" role="listbox" hidden></div>
						</div>
					</div>

					<div class="gw-quiz-group">
						<p class="gw-quiz-label">19. How would you prefer us to contact you?</p>
						<div class="gw-quiz-options gw-quiz-options-grid">
							<label class="gw-radio"><input type="radio" name="contact_preference" value="Email"><span>Email</span></label>
							<label class="gw-radio"><input type="radio" name="contact_preference" value="WhatsApp"><span>WhatsApp</span></label>
							<label class="gw-radio"><input type="radio" name="contact_preference" value="Phone Call"><span>Phone Call</span></label>
						</div>
					</div>

					<div class="gw-privacy-box">
						<label class="gw-check gw-check-privacy">
							<input type="checkbox" name="privacy_consent" value="1" id="gw_privacy_consent" required>
							<span>I agree to be contacted by Galway regarding my travel enquiry and accept the <a href="<?php echo esc_url( $privacy_url ); ?>" target="_blank" rel="noopener noreferrer" class="gw-privacy-link">Privacy Policy</a>. <span class="gw-req">*</span></span>
						</label>
					</div>
				</div>
			</div>

			<div class="gw-quiz-msg" aria-live="polite"></div>

			<div class="gw-quiz-nav">
				<button type="button" class="gw-btn-pill gw-quiz-back" hidden>&larr; Back</button>
				<div class="gw-quiz-nav-right">
					<button type="button" class="gw-btn-pill gw-quiz-next">Next Step &rarr;</button>
					<div class="gw-quiz-submit-wrap" hidden>
						<button type="submit" class="gw-quiz-submit">SUBMIT ENQUIRY &rarr;</button>
						<p class="gw-quiz-submit-note">Your journey starts here. Our team will be delighted to help you plan it.</p>
					</div>
				</div>
			</div>
		</form>

		<div class="gw-quiz-thanks" hidden>
			<span class="gw-thanks-badge" aria-hidden="true">&#10003;</span>
			<p class="gw-step-eyebrow">AFTER SUBMISSION</p>
			<h3 class="gw-thanks-title">Thank you for choosing Galway!</h3>
			<p class="gw-thanks-copy">Your journey begins with us. We&#8217;ve received your enquiry, and our travel specialists will be in touch to start creating an experience tailored to you.</p>
			<button type="button" class="gw-btn-pill gw-quiz-reset">Start Another Enquiry</button>
		</div>
	</div>
	<?php
	return ob_get_clean();
}
add_shortcode( 'galway_trip_quiz', 'galway_anim_trip_quiz_shortcode' );

/**
 * Permite renderizar [galway_trip_quiz] incluso dentro de widgets de párrafo de Elementor sin romper el DOM <p><form>.
 */
function galway_anim_render_quiz_in_widget( $content ) {
	if ( false !== strpos( $content, '[galway_trip_quiz]' ) ) {
		$html    = galway_anim_trip_quiz_shortcode();
		$wrapped = preg_replace( '/<p([^>]*)>\s*\[galway_trip_quiz\]\s*<\/p>/i', '<div$1>' . $html . '</div>', $content, 1, $count );
		$content = ( $count > 0 && null !== $wrapped ) ? $wrapped : str_replace( '[galway_trip_quiz]', $html, $content );
	}
	return $content;
}
add_filter( 'elementor/widget/render_content', 'galway_anim_render_quiz_in_widget', 10, 1 );

/**
 * Procesa el envío AJAX del formulario completo [galway_trip_quiz] y lo envía a hello@galway.com.ec.
 */
function galway_anim_handle_quiz_submit() {
	check_ajax_referer( 'galway_quiz_nonce', 'nonce' );

	$post_arr = function ( $key ) {
		if ( ! isset( $_POST[ $key ] ) ) {
			return array();
		}
		return array_values( array_filter( array_map( 'sanitize_text_field', (array) wp_unslash( $_POST[ $key ] ) ) ) );
	};
	$post_str = function ( $key ) {
		return isset( $_POST[ $key ] ) ? sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) : '';
	};
	$post_area = function ( $key ) {
		return isset( $_POST[ $key ] ) ? sanitize_textarea_field( wp_unslash( $_POST[ $key ] ) ) : '';
	};

	$first_name  = $post_str( 'first_name' );
	$last_name   = $post_str( 'last_name' );
	$email       = isset( $_POST['traveler_email'] ) ? sanitize_email( wp_unslash( $_POST['traveler_email'] ) ) : '';
	$phone       = $post_str( 'phone_whatsapp' );
	$country     = $post_str( 'country' );
	$contact_via = $post_str( 'contact_preference' );
	$consent     = $post_str( 'privacy_consent' );

	if ( '' === $first_name || '' === $last_name ) {
		wp_send_json_error( array( 'message' => 'Please enter your first and last name.' ) );
	}
	if ( empty( $email ) || ! is_email( $email ) ) {
		wp_send_json_error( array( 'message' => 'Please enter a valid email address.' ) );
	}
	if ( '' === $country ) {
		wp_send_json_error( array( 'message' => 'Please select your country of residence.' ) );
	}
	if ( '1' !== $consent ) {
		wp_send_json_error( array( 'message' => 'Please accept the Privacy Policy to continue.' ) );
	}

	$destinations      = $post_arr( 'destinations' );
	$mainland_places   = $post_arr( 'mainland_places' );
	$galapagos_style   = $post_str( 'galapagos_style' );
	$galapagos_exp     = $post_arr( 'galapagos_experiences' );
	$experiences       = $post_arr( 'experiences' );
	$special_occasion  = $post_str( 'special_occasion' );

	$pref_month        = $post_str( 'preferred_month' );
	$pref_year         = $post_str( 'preferred_year' );
	$dates_flexible    = $post_str( 'dates_flexible' );
	$trip_duration     = $post_str( 'trip_duration' );
	$num_adults        = $post_str( 'num_adults' );
	$num_children      = $post_str( 'num_children' );
	$children_ages     = $post_str( 'children_ages' );
	$travel_party      = $post_str( 'travel_party' );
	$accommodation     = $post_arr( 'accommodation' );
	$travel_pace       = $post_str( 'travel_pace' );
	$budget_usd        = $post_str( 'budget_usd' );
	$budget_guidance   = ( '1' === $post_str( 'budget_guidance' ) ) ? 'Yes — would appreciate guidance' : 'No';
	$special_dream     = $post_area( 'special_dream' );
	$special_notes     = $post_area( 'special_notes' );

	$fmt = function ( $val ) {
		if ( is_array( $val ) ) {
			return ! empty( $val ) ? implode( ', ', $val ) : '—';
		}
		return '' !== trim( (string) $val ) ? (string) $val : '—';
	};

	$rows = array(
		'STEP 01 — DESTINATION & STYLE' => null,
		'1. Destinations'               => $fmt( $destinations ),
		'1A. Mainland Ecuador Places'   => $fmt( $mainland_places ),
		'1B. Galápagos Exploration'     => $fmt( $galapagos_style ),
		'1C. Galápagos Experiences'     => $fmt( $galapagos_exp ),
		'2. General Experiences'        => $fmt( $experiences ),
		'3. Special Occasion'           => $fmt( $special_occasion ),
		'STEP 02 — TRIP DETAILS'        => null,
		'4. Preferred Travel Date'      => trim( $fmt( $pref_month ) . ' / ' . $fmt( $pref_year ) ),
		'5. Dates Flexible'             => $fmt( $dates_flexible ),
		'6. Journey Duration'           => $fmt( $trip_duration ),
		'7. Adults / Children'          => 'Adults: ' . $fmt( $num_adults ) . ' | Children: ' . ( '' !== $num_children ? $num_children : '0' ) . ( '' !== $children_ages ? ' (Ages: ' . $children_ages . ')' : '' ),
		'8. Travelling With'            => $fmt( $travel_party ),
		'9. Accommodation Style'        => $fmt( $accommodation ),
		'10. Preferred Pace'            => $fmt( $travel_pace ),
		'11. Budget per Person (USD)'   => ( '' !== $budget_usd ? '$' . $budget_usd . ' USD' : '—' ) . ' | Guidance requested: ' . $budget_guidance,
		'12. Dream Experiences'         => $fmt( $special_dream ),
		'13. Special Requirements'      => $fmt( $special_notes ),
		'STEP 03 — CONTACT INFORMATION' => null,
		'14-15. Full Name'              => trim( $first_name . ' ' . $last_name ),
		'16. Email Address'             => $email,
		'17. Phone / WhatsApp'          => $fmt( $phone ),
		'18. Country of Residence'      => $country,
		'19. Preferred Contact Method'  => $fmt( $contact_via ),
		'Privacy Policy Accepted'       => 'Yes (accepted on ' . wp_date( 'Y-m-d H:i' ) . ')',
	);

	$html_body = '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f5f3ee;padding:24px;color:#0b3e5e;">'
		. '<div style="max-width:680px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid #d9d4c7;overflow:hidden;">'
		. '<div style="background:#063B59;color:#ffffff;padding:22px 28px;">'
		. '<h2 style="margin:0;font-size:20px;letter-spacing:0.08em;">GALWAY · PLAN YOUR TRIP ENQUIRY</h2>'
		. '<p style="margin:6px 0 0;font-size:13px;color:#d4b16a;">' . esc_html( trim( $first_name . ' ' . $last_name ) ) . ' (' . esc_html( $country ) . ')</p>'
		. '</div><table style="width:100%;border-collapse:collapse;font-size:14px;">';

	foreach ( $rows as $label => $value ) {
		if ( null === $value ) {
			$html_body .= '<tr><td colspan="2" style="background:#f5f3ee;color:#063B59;font-weight:700;padding:12px 20px;font-size:12px;letter-spacing:0.1em;border-top:1px solid #e5e0d4;">' . esc_html( $label ) . '</td></tr>';
		} else {
			$html_body .= '<tr>'
				. '<td style="padding:10px 20px;border-bottom:1px solid #f0ece2;font-weight:600;width:38%;vertical-align:top;color:#0b3e5e;">' . esc_html( $label ) . '</td>'
				. '<td style="padding:10px 20px;border-bottom:1px solid #f0ece2;color:#2c4a5e;white-space:pre-line;">' . esc_html( $value ) . '</td>'
				. '</tr>';
		}
	}
	$html_body .= '</table></div></body></html>';

	$to      = 'hello@galway.com.ec';
	$subject = sprintf( '[Plan Your Trip] %s %s — %s', $first_name, $last_name, $fmt( $destinations ) );
	$headers = array(
		'Content-Type: text/html; charset=UTF-8',
		'From: Galway Your Own Way <hello@galway.com.ec>',
		'Reply-To: ' . trim( $first_name . ' ' . $last_name ) . ' <' . $email . '>',
	);

	$sent = wp_mail( $to, $subject, $html_body, $headers );
	if ( ! $sent ) {
		wp_send_json_error(
			array(
				'message' => 'Could not send your enquiry right now. Please write directly to hello@galway.com.ec.',
			)
		);
	}

	wp_send_json_success(
		array(
			'message' => 'Thank you for choosing Galway! Our travel specialists will be in touch soon.',
		)
	);
}
add_action( 'wp_ajax_galway_quiz_submit', 'galway_anim_handle_quiz_submit' );
add_action( 'wp_ajax_nopriv_galway_quiz_submit', 'galway_anim_handle_quiz_submit' );

/**
 * Panel de ajustes en WordPress: Ajustes > Galway Audios (AUDIOS: Superficie / Submarino).
 */
function galway_anim_register_audio_settings() {
	register_setting(
		'galway_anim_audios_group',
		'galway_audio_superficie',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'esc_url_raw',
			'default'           => '',
		)
	);

	register_setting(
		'galway_anim_audios_group',
		'galway_audio_submarino',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'esc_url_raw',
			'default'           => '',
		)
	);

	register_setting(
		'galway_anim_audios_group',
		'galway_audio_volume',
		array(
			'type'              => 'integer',
			'sanitize_callback' => function ( $val ) {
				return max( 0, min( 100, intval( $val ) ) );
			},
			'default'           => 45,
		)
	);

	register_setting(
		'galway_anim_audios_group',
		'galway_wetravel_url',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'esc_url_raw',
			'default'           => '',
		)
	);

	register_setting(
		'galway_anim_audios_group',
		'galway_wetravel_embed',
		array(
			'type'    => 'string',
			'default' => '',
		)
	);

	foreach (
		array(
			'galway_tpl_header_id' => GALWAY_ANIM_TPL_HEADER_ID,
			'galway_tpl_bottom_id' => GALWAY_ANIM_TPL_BOTTOM_ID,
			'galway_tpl_menu_id'   => GALWAY_ANIM_TPL_MENU_ID,
		) as $opt_key => $default_id
	) {
		register_setting(
			'galway_anim_audios_group',
			$opt_key,
			array(
				'type'              => 'integer',
				'sanitize_callback' => 'absint',
				'default'           => $default_id,
			)
		);
	}
}
add_action( 'admin_init', 'galway_anim_register_audio_settings' );

function galway_anim_add_audio_menu() {
	add_options_page(
		'Galway Ajustes',
		'Galway Audios y WeTravel',
		'manage_options',
		'galway-audios',
		'galway_anim_render_audio_page'
	);
}
add_action( 'admin_menu', 'galway_anim_add_audio_menu' );

function galway_anim_admin_enqueue_media( $hook ) {
	if ( 'settings_page_galway-audios' === $hook ) {
		wp_enqueue_media();
	}
}
add_action( 'admin_enqueue_scripts', 'galway_anim_admin_enqueue_media' );

function galway_anim_render_audio_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$superficie     = get_option( 'galway_audio_superficie', '' );
	$submarino      = get_option( 'galway_audio_submarino', '' );
	$volume         = intval( get_option( 'galway_audio_volume', 45 ) );
	$wetravel_url   = get_option( 'galway_wetravel_url', '' );
	$wetravel_embed = get_option( 'galway_wetravel_embed', '' );
	$tpl_header_id  = absint( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) );
	$tpl_bottom_id  = absint( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) );
	$tpl_menu_id    = absint( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) );
	?>
	<div class="wrap">
		<h1>GALWAY · AUDIOS Y WETRAVEL</h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'galway_anim_audios_group' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="galway_audio_superficie">Audio Superficie</label></th>
					<td>
						<input type="url" id="galway_audio_superficie" name="galway_audio_superficie" value="<?php echo esc_attr( $superficie ); ?>" class="regular-text">
						<button type="button" class="button gw-pick-audio" data-target="galway_audio_superficie">Elegir MP3</button>
						<button type="button" class="button gw-clear-audio" data-target="galway_audio_superficie">Quitar</button>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="galway_audio_submarino">Audio Submarino</label></th>
					<td>
						<input type="url" id="galway_audio_submarino" name="galway_audio_submarino" value="<?php echo esc_attr( $submarino ); ?>" class="regular-text">
						<button type="button" class="button gw-pick-audio" data-target="galway_audio_submarino">Elegir MP3</button>
						<button type="button" class="button gw-clear-audio" data-target="galway_audio_submarino">Quitar</button>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="galway_audio_volume">Volumen</label></th>
					<td>
						<input type="range" id="galway_audio_volume" name="galway_audio_volume" min="0" max="100" value="<?php echo esc_attr( $volume ); ?>" oninput="document.getElementById('gw_vol_label').textContent = this.value + '%';">
						<span id="gw_vol_label"><?php echo esc_html( $volume ); ?>%</span>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="galway_wetravel_url">URL Reseñas WeTravel</label></th>
					<td>
						<input type="url" id="galway_wetravel_url" name="galway_wetravel_url" value="<?php echo esc_attr( $wetravel_url ); ?>" class="regular-text" placeholder="https://www.wetravel.com/users/...">
						<p class="description">Enlace directo a tu perfil/reseñas verificadas de WeTravel para el botón <strong>READ ALL REVIEWS</strong>.</p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="galway_wetravel_embed">Código Widget WeTravel</label></th>
					<td>
						<textarea id="galway_wetravel_embed" name="galway_wetravel_embed" rows="4" class="large-text code" placeholder="&lt;div id=&quot;wetravel-reviews-widget&quot;&gt;&lt;/div&gt;&lt;script src=&quot;...&quot;&gt;&lt;/script&gt;"><?php echo esc_textarea( $wetravel_embed ); ?></textarea>
						<p class="description">Pega aquí el código HTML/JS generado desde tu cuenta de WeTravel (<em>Business Settings &rarr; Reviews / Website Widgets</em>) para vincular el widget en vivo.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Plantillas Elementor Globales</th>
					<td>
						<p class="description" style="margin-bottom:8px;">IDs de las plantillas guardadas en <strong>Plantillas &rarr; Plantillas guardadas</strong> que se muestran en toda la web (0 = respaldo por defecto):</p>
						<label>Header ID: <input type="number" min="0" name="galway_tpl_header_id" value="<?php echo esc_attr( $tpl_header_id ); ?>" class="small-text"></label>
						<?php if ( $tpl_header_id > 0 ) : ?><a class="button button-small" target="_blank" href="<?php echo esc_url( admin_url( 'post.php?post=' . $tpl_header_id . '&action=elementor' ) ); ?>">Editar Header</a><?php endif; ?>
						&nbsp;&nbsp;
						<label>Barra Inferior ID: <input type="number" min="0" name="galway_tpl_bottom_id" value="<?php echo esc_attr( $tpl_bottom_id ); ?>" class="small-text"></label>
						<?php if ( $tpl_bottom_id > 0 ) : ?><a class="button button-small" target="_blank" href="<?php echo esc_url( admin_url( 'post.php?post=' . $tpl_bottom_id . '&action=elementor' ) ); ?>">Editar Barra</a><?php endif; ?>
						&nbsp;&nbsp;
						<label>Menú Overlay ID: <input type="number" min="0" name="galway_tpl_menu_id" value="<?php echo esc_attr( $tpl_menu_id ); ?>" class="small-text"></label>
						<?php if ( $tpl_menu_id > 0 ) : ?><a class="button button-small" target="_blank" href="<?php echo esc_url( admin_url( 'post.php?post=' . $tpl_menu_id . '&action=elementor' ) ); ?>">Editar Menú</a><?php endif; ?>
					</td>
				</tr>
			</table>
			<?php submit_button( 'Guardar' ); ?>
		</form>
	</div>
	<script>
	jQuery(function($){
		$('.gw-pick-audio').on('click', function(e){
			e.preventDefault();
			var targetId = $(this).data('target');
			var frame = wp.media({ title: 'Elegir audio MP3', library: { type: 'audio' }, multiple: false });
			frame.on('select', function(){
				var att = frame.state().get('selection').first().toJSON();
				$('#' + targetId).val(att.url);
			});
			frame.open();
		});
		$('.gw-clear-audio').on('click', function(e){
			e.preventDefault();
			$('#' + $(this).data('target')).val('');
		});
	});
	</script>
	<?php
}

/**
 * Pre-renderiza las plantillas globales antes de </head> para que Elementor compile y encole sus estilos V4.
 */
function galway_anim_prepare_templates() {
	if ( is_admin() || galway_anim_is_elementor_editor() || is_singular( 'elementor_library' ) ) {
		return;
	}
	foreach (
		array(
			absint( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) ),
			absint( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) ),
			absint( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) ),
		) as $tpl_id
	) {
		if ( $tpl_id > 0 ) {
			galway_anim_get_template_html( $tpl_id );
		}
	}
}
add_action( 'wp_enqueue_scripts', 'galway_anim_prepare_templates', 5 );

/**
 * Obtiene el HTML renderizado por Elementor para una plantilla global si está publicada (con caché por petición).
 */
function galway_anim_get_template_html( $tpl_id ) {
	static $cache = array();
	$tpl_id = absint( $tpl_id );
	if ( isset( $cache[ $tpl_id ] ) ) {
		return $cache[ $tpl_id ];
	}
	if ( $tpl_id <= 0 || 'publish' !== get_post_status( $tpl_id ) ) {
		$cache[ $tpl_id ] = '';
		return '';
	}
	if ( class_exists( '\Elementor\Plugin' ) && isset( \Elementor\Plugin::$instance->frontend ) ) {
		$html = \Elementor\Plugin::$instance->frontend->get_builder_content_for_display( $tpl_id, true );
		wp_reset_postdata();
		$cache[ $tpl_id ] = is_string( $html ) ? trim( $html ) : '';
		return $cache[ $tpl_id ];
	}
	$cache[ $tpl_id ] = '';
	return '';
}

/**
 * Renderiza Header, Menú Sánduche Overlay (con HOME + página activa en bold) y Barra Footer Glassmorphism unificados en todo el frontend.
 * Lee las plantillas editables de Elementor cuando existen y conserva respaldo automático.
 */
function galway_anim_render_global_chrome() {
	if ( is_admin() || galway_anim_is_elementor_editor() || is_singular( 'elementor_library' ) ) {
		return;
	}

	$tpl_header_html = galway_anim_get_template_html( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) );
	$tpl_bottom_html = galway_anim_get_template_html( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) );
	$tpl_menu_html   = galway_anim_get_template_html( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) );

	$tpl_header_html = galway_anim_get_template_html( get_option( 'galway_tpl_header_id', GALWAY_ANIM_TPL_HEADER_ID ) );
	$tpl_bottom_html = galway_anim_get_template_html( get_option( 'galway_tpl_bottom_id', GALWAY_ANIM_TPL_BOTTOM_ID ) );
	$tpl_menu_html   = galway_anim_get_template_html( get_option( 'galway_tpl_menu_id', GALWAY_ANIM_TPL_MENU_ID ) );

	$req_path = '';
	if ( isset( $_SERVER['REQUEST_URI'] ) ) {
		$parsed   = wp_parse_url( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH );
		$req_path = strtolower( trim( (string) $parsed, '/' ) );
	}

	$active_key = '';
	if ( false !== strpos( $req_path, 'journeys' ) ) {
		$active_key = 'journeys';
	} elseif ( false !== strpos( $req_path, 'about-us' ) ) {
		$active_key = 'about-us';
	} elseif ( false !== strpos( $req_path, 'islands' ) ) {
		$active_key = 'the-islands';
	} elseif ( false !== strpos( $req_path, 'community' ) ) {
		$active_key = 'community';
	} elseif ( false !== strpos( $req_path, 'mainland' ) ) {
		$active_key = 'mainland-ecuador';
	} elseif ( is_front_page() || is_home() || '' === $req_path || 'home-2' === $req_path || 'home' === $req_path ) {
		$active_key = 'home';
	}

	$home_url        = 'https://www.galway.com.ec/home-2/';
	$journeys_url    = 'https://www.galway.com.ec/journeys/';
	$islands_url     = 'https://www.galway.com.ec/the-islands/';
	$mainland_url    = 'https://www.galway.com.ec/mainland-ecuador/';
	$about_url       = 'https://www.galway.com.ec/about-us/';
	$header_logo_url = GALWAY_ANIM_URL . 'assets/img/gw-iso-blanco.png';
	$logo_url        = 'https://www.galway.com.ec/wp-content/uploads/2026/11/gw-logo-blanco.png';

	$nav_items = array(
		array( 'key' => 'home', 'label_en' => 'HOME', 'label_es' => 'INICIO', 'url' => $home_url, 'class' => '' ),
		array( 'key' => 'journeys', 'label_en' => 'JOURNEYS', 'label_es' => 'VIAJES', 'url' => $journeys_url, 'class' => 'gw-journeys-trigger' ),
		array( 'key' => 'the-islands', 'label_en' => 'THE ISLANDS', 'label_es' => 'LAS ISLAS', 'url' => $islands_url, 'class' => '' ),
		array( 'key' => 'mainland-ecuador', 'label_en' => 'MAINLAND ECUADOR', 'label_es' => 'ECUADOR CONTINENTAL', 'url' => $mainland_url, 'class' => '' ),
		array( 'key' => 'about-us', 'label_en' => 'ABOUT US', 'label_es' => 'NOSOTROS', 'url' => $about_url, 'class' => '' ),
	);

	$menu_previews = array(
		'home' => array(
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/explore-new.webp', 'en' => 'EXPLORE', 'es' => 'EXPLORA', 'url' => $home_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/discover.webp', 'en' => 'DISCOVER', 'es' => 'DESCUBRE', 'url' => $home_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/learn.webp', 'en' => 'LEARN', 'es' => 'APRENDE', 'url' => $home_url ),
		),
		'journeys' => array(
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/card-on-board.webp', 'en' => 'ON-BOARD', 'es' => 'A BORDO', 'url' => $journeys_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/card-island-hopping.webp', 'en' => 'ISLAND<br>HOPPING', 'es' => 'ISLAND<br>HOPPING', 'url' => $journeys_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/card-diving.webp', 'en' => 'DIVING', 'es' => 'BUCEO', 'url' => $journeys_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/card-education.webp', 'en' => 'EDUCATION', 'es' => 'EDUCACIÓN', 'url' => $journeys_url ),
		),
		'the-islands' => array(
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/islands-volcano-magma.webp', 'en' => 'VOLCANIC ORIGIN', 'es' => 'ORIGEN VOLCÁNICO', 'url' => $islands_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/islands-hero.webp', 'en' => 'ISLAND EXPLORER', 'es' => 'EXPLORAR ISLAS', 'url' => $islands_url ),
		),
		'mainland-ecuador' => array(
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/mainland-quito-2.webp', 'en' => 'QUITO', 'es' => 'QUITO', 'url' => $mainland_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/mainland-cuenca-2.webp', 'en' => 'CUENCA', 'es' => 'CUENCA', 'url' => $mainland_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/12/mainland-amazonia-3.webp', 'en' => 'AMAZONÍA', 'es' => 'AMAZONÍA', 'url' => $mainland_url ),
		),
		'about-us' => array(
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/roberta-cristina-scaled.png', 'en' => 'OUR TEAM', 'es' => 'NUESTRO EQUIPO', 'url' => $about_url ),
			array( 'img' => 'https://www.galway.com.ec/wp-content/uploads/2026/11/about-us-fondo.webp', 'en' => 'SINCE 2006', 'es' => 'DESDE 2006', 'url' => $about_url ),
		),
	);

	if ( '' !== $tpl_header_html ) :
		?>
		<header class="gw-global-header gw-is-template" role="banner">
			<?php echo $tpl_header_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</header>
	<?php else : ?>
	<header class="gw-global-header" role="banner">
		<a class="gw-gh-brand" href="<?php echo esc_url( $home_url ); ?>">
			<span class="gw-gh-logo-stack">
				<img src="<?php echo esc_url( $header_logo_url ); ?>" alt="Galapagos Your Own Way" class="gw-gh-logo">
				<span class="gw-gh-logo-since notranslate" translate="no">SINCE 2006</span>
			</span>
			<span class="gw-gh-since notranslate" translate="no">GALÁPAGOS YOUR OWN WAY</span>
		</a>
		<div class="gw-gh-right">
			<div class="gw-gh-lang notranslate" translate="no" role="group" aria-label="Idioma">
				<button type="button" class="gw-lang-btn is-active" data-gw-lang="en">EN</button>
				<span class="gw-lang-sep">|</span>
				<button type="button" class="gw-lang-btn" data-gw-lang="es">ES</button>
			</div>
			<button type="button" class="gw-gh-menu-btn gw-menu-toggle" aria-label="Abrir menú">
				<svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
					<line x1="0" y1="2" x2="24" y2="2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
					<line x1="0" y1="9" x2="24" y2="9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
					<line x1="0" y1="16" x2="24" y2="16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
				</svg>
			</button>
		</div>
	</header>
	<?php endif; ?>

	<?php if ( '' !== $tpl_menu_html ) : ?>
		<div class="gw-global-menu gw-is-template notranslate" translate="no" aria-hidden="true">
			<?php echo $tpl_menu_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	<?php else : ?>
	<div class="gw-global-menu notranslate" translate="no" aria-hidden="true">
		<div class="gw-gm-stage">
			<div class="gw-gm-preview-wrap" aria-hidden="true">
				<?php foreach ( $menu_previews as $preview_key => $cards ) : ?>
					<div class="gw-gm-cards" data-gw-preview="<?php echo esc_attr( $preview_key ); ?>" data-count="<?php echo esc_attr( count( $cards ) ); ?>">
						<?php foreach ( $cards as $card ) : ?>
							<a class="gw-gm-card" href="<?php echo esc_url( $card['url'] ); ?>">
								<img src="<?php echo esc_url( $card['img'] ); ?>" alt="<?php echo esc_attr( wp_strip_all_tags( $card['en'] ) ); ?>" loading="lazy">
								<span class="gw-gm-card-title notranslate" translate="no" data-label-en="<?php echo esc_attr( $card['en'] ); ?>" data-label-es="<?php echo esc_attr( $card['es'] ); ?>"><?php echo wp_kses( $card['en'], array( 'br' => array() ) ); ?></span>
							</a>
						<?php endforeach; ?>
					</div>
				<?php endforeach; ?>
			</div>
			<nav class="gw-gm-nav" aria-label="Menú principal">
			<button type="button" class="gw-gm-close gw-menu-close" aria-label="Cerrar menú">
				<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<line x1="3" y1="3" x2="17" y2="17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
					<line x1="17" y1="3" x2="3" y2="17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
				</svg>
			</button>
			<?php foreach ( $nav_items as $item ) :
				$classes = array( 'gw-gm-link', 'notranslate' );
				if ( ! empty( $item['class'] ) ) {
					$classes[] = $item['class'];
				}
				if ( $active_key === $item['key'] ) {
					$classes[] = 'is-active';
				}
				?>
				<a class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" translate="no" href="<?php echo esc_url( $item['url'] ); ?>" data-gw-nav="<?php echo esc_attr( $item['key'] ); ?>" data-label-en="<?php echo esc_attr( $item['label_en'] ); ?>" data-label-es="<?php echo esc_attr( $item['label_es'] ); ?>"><?php echo esc_html( $item['label_en'] ); ?></a>
			<?php endforeach; ?>
		</nav>
		</div>
	</div>
	<?php endif; ?>

	<?php if ( '' !== $tpl_bottom_html ) : ?>
		<div class="gw-global-footer-bar gw-is-template" role="contentinfo">
			<?php echo $tpl_bottom_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	<?php else : ?>
	<div class="gw-global-footer-bar" role="contentinfo">
		<a class="gw-gfb-left" href="<?php echo esc_url( $home_url ); ?>">
			<span class="gw-gfb-logo-stack">
				<img src="<?php echo esc_url( $logo_url ); ?>" alt="GW" class="gw-gfb-logo">
				<span class="gw-gfb-logo-since notranslate" translate="no">SINCE 2006</span>
			</span>
			<span class="gw-gfb-slogan">GALÁPAGOS, YOUR OWN WAY.</span>
		</a>
	</div>
	<?php endif; ?>
	<div id="gw_google_translate_el" class="gw-gt-hidden" aria-hidden="true"></div>
	<?php
}
add_action( 'wp_footer', 'galway_anim_render_global_chrome', 5 );

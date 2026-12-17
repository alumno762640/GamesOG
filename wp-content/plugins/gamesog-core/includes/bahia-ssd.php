<?php
/**
 * Bahía SSD SATA: soportes de coleccionista de 2,5" con "tarjeta de juego".
 * Producto de demostración: disco vacío, sin juegos, licencias ni descargas.
 */
if (!defined("ABSPATH")) exit;

function gamesog_ssd_models() {
 static $models = null;
 if ($models === null) {
  $raw = @file_get_contents(dirname(__DIR__) . "/data/ssd-models.json");
  $models = $raw ? json_decode($raw, true) : [];
  if (!is_array($models)) $models = [];
 }
 return $models;
}
function gamesog_ssd_is($product) { return $product instanceof WC_Product && $product->get_meta("_gamesog_ssd") === "1"; }
function gamesog_ssd_cap($gb) { return $gb >= 1000 ? rtrim(rtrim(number_format($gb / 1000, 1, ",", ""), "0"), ",") . " TB" : $gb . " GB"; }

add_action("admin_init", "gamesog_ssd_seed");
function gamesog_ssd_seed() {
 if (!class_exists("WooCommerce") || (!defined("WP_CLI") && !current_user_can("manage_options"))) return;
 foreach (gamesog_ssd_models() as $m) {
  $sku = "gamesog-ssd-" . $m["slug"];
  if (wc_get_product_id_by_sku($sku)) continue;
  $p = new WC_Product_Simple();
  $p->set_name("SSD SATA " . $m["marca"] . " " . $m["nombre"]);
  $p->set_slug("ssd-" . $m["slug"]);
  $p->set_sku($sku);
  $p->set_status("publish");
  $p->set_catalog_visibility("hidden");
  $p->set_virtual(true);
  $p->set_downloadable(false);
  $p->set_sold_individually(false);
  $p->set_regular_price(number_format((float) $m["precio"], 2, ".", ""));
  $p->set_description("Soporte de coleccionista SSD SATA de 2,5 pulgadas (" . gamesog_ssd_cap($m["gb"]) . "), con su tarjeta de juego para la Bahía SSD. Concepto académico: el disco se entrega vacío; no incluye videojuegos, licencias, descargas ni copias.");
  $p->update_meta_data("_gamesog_ssd", "1");
  $p->update_meta_data("_gamesog_ssd_slug", $m["slug"]);
  $p->save();
 }
 if (!get_page_by_path("bahia")) wp_insert_post(["post_type" => "page", "post_status" => "publish", "post_name" => "bahia", "post_title" => "Bahía SSD", "post_content" => "[gamesog_bahia]"]);
}

function gamesog_ssd_card_svg($m) {
 $c = esc_attr($m["color"]);
 $pins = "";
 for ($i = 0; $i < 12; $i++) $pins .= '<rect x="' . (24 + $i * 6) . '" y="125" width="3.5" height="14" fill="#d4a94a"/>';
 return '<svg viewBox="0 0 120 150" aria-hidden="true" focusable="false"><path d="M10 8h100v112l-12 22H22l-12-22z" fill="#1c2128" stroke="' . $c . '" stroke-width="3"/><rect x="20" y="18" width="80" height="62" rx="4" fill="#0b0d10" stroke="' . $c . '" stroke-opacity=".6"/><path d="M28 70l22-30 14 18 12-12 16 24z" fill="' . $c . '" opacity=".85"/><circle cx="82" cy="34" r="7" fill="#ff8f52"/><text x="60" y="97" text-anchor="middle" font-size="9" font-weight="700" fill="#e8ecf1" font-family="monospace">' . esc_html(strtoupper($m["nombre"])) . '</text><text x="60" y="111" text-anchor="middle" font-size="12" font-weight="700" fill="' . $c . '" font-family="monospace">' . esc_html(gamesog_ssd_cap($m["gb"])) . '</text>' . $pins . '</svg>';
}

add_shortcode("gamesog_bahia", function () {
 if (!function_exists("wc_get_product_id_by_sku")) return "";
 $img = get_template_directory_uri() . "/assets/images/ssd/";
 $cards = ""; $store = "";
 foreach (gamesog_ssd_models() as $m) {
  $id = wc_get_product_id_by_sku("gamesog-ssd-" . $m["slug"]);
  if (!$id) continue;
  $price = wc_price((float) $m["precio"]);
  $add = add_query_arg("add-to-cart", $id, home_url("/bahia/"));
  $attrs = ' data-slug="' . esc_attr($m["slug"]) . '" data-name="' . esc_attr($m["nombre"]) . '" data-brand="' . esc_attr($m["marca"]) . '" data-cap="' . esc_attr(gamesog_ssd_cap($m["gb"])) . '" data-gb="' . (int) $m["gb"] . '" data-read="' . (int) $m["lectura"] . '" data-write="' . (int) $m["escritura"] . '" data-tbw="' . (int) $m["tbw"] . '" data-price="' . esc_attr(number_format((float) $m["precio"], 2, ",", ".")) . ' €" data-add="' . esc_url($add) . '"';
  $cards .= '<button type="button" class="ssd-card" data-ssd-card aria-pressed="false"' . $attrs . '>' . gamesog_ssd_card_svg($m) . '<span>' . esc_html($m["nombre"]) . '</span></button>';
  $store .= '<article class="ssd-product"><img loading="lazy" src="' . esc_url($img . $m["slug"] . ".png") . '" alt="SSD SATA ' . esc_attr($m["marca"] . " " . $m["nombre"]) . ' con su tarjeta de juego" width="600" height="400"><h3>' . esc_html($m["marca"] . " " . $m["nombre"]) . '</h3><p>' . esc_html(gamesog_ssd_cap($m["gb"])) . ' · ' . (int) $m["lectura"] . '/' . (int) $m["escritura"] . ' MB/s · ' . (int) $m["tbw"] . ' TBW · ' . esc_html($m["rareza"]) . '</p><p class="ssd-price">' . wp_kses_post($price) . '</p><a class="button" href="' . esc_url($add) . '">Añadir al pedido</a></article>';
 }
 $bays = "";
 for ($i = 1; $i <= 4; $i++) {
  $bays .= '<section class="ssd-bay" data-bay="' . ($i - 1) . '" aria-label="Bahía ' . $i . '"><header><span>BAHÍA ' . $i . '</span><i class="ssd-led" aria-hidden="true"></i></header><div class="ssd-screen" data-screen role="status" aria-live="polite"><p class="ssd-empty">Inserta una tarjeta</p></div><div class="ssd-actions"><button type="button" class="button secondary" data-insert>Insertar tarjeta</button><button type="button" class="button" data-start hidden>START</button><a class="button" data-buy hidden href="#">Añadir al pedido</a><button type="button" class="button secondary" data-eject hidden>Expulsar</button></div></section>';
 }
 return '<div class="ssd-bahia" data-ssd-bahia><p class="notice">Proyecto académico. Los discos se venden vacíos como soporte de coleccionista: no incluyen videojuegos, licencias ni descargas. El pedido es una demostración sin cobro ni envío.</p><h2>Elige una tarjeta</h2><p class="ssd-help">Selecciona una tarjeta y pulsa «Insertar tarjeta» en una bahía libre, o arrástrala hasta ella. Al insertarla el disco arranca como un videojuego.</p><div class="ssd-shelf" role="group" aria-label="Tarjetas disponibles">' . $cards . '</div><p class="ssd-total" data-total role="status"></p><div class="ssd-bays">' . $bays . '</div><h2>Tienda de discos</h2><div class="ssd-store">' . $store . '</div></div>';
});

add_action("wp_enqueue_scripts", function () {
 if (!is_singular("page") || !has_shortcode((string) get_post_field("post_content", get_queried_object_id()), "gamesog_bahia")) return;
 $d = get_template_directory();
 wp_enqueue_style("gamesog-bahia", get_template_directory_uri() . "/assets/css/bahia.css", ["gamesog-polish"], filemtime($d . "/assets/css/bahia.css"));
 wp_enqueue_script("gamesog-bahia", get_template_directory_uri() . "/assets/js/bahia.js", [], filemtime($d . "/assets/js/bahia.js"), true);
}, 20);

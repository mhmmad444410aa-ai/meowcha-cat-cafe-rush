package game.meowcha.rush;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.TextView;
import java.io.*;
public final class Game extends Activity {
 private WebView web;
 private Ads ads;
 void continueRound(){web.evaluateJavascript("window.dispatchEvent(new Event('roundready'))",null);}
 private static final String PAGE="https://appassets.androidplatform.net/index.html";
 @Override public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  android.widget.LinearLayout root=new android.widget.LinearLayout(this);
  root.setOrientation(android.widget.LinearLayout.VERTICAL);
  root.addView(web,new android.widget.LinearLayout.LayoutParams(-1,0,1));
  ads=new Ads(this,root);
  root.addOnLayoutChangeListener((v,l,t,r,d,ol,ot,or,od)->ads.layout());
  root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
   public WindowInsets onApplyWindowInsets(View v,WindowInsets in){
    v.setPadding(in.getSystemWindowInsetLeft(),in.getSystemWindowInsetTop(),in.getSystemWindowInsetRight(),in.getSystemWindowInsetBottom());return in;
   }
  });
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !PAGE.equals(r.getUrl().toString());}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    if(PAGE.equals(r.getUrl().toString()))try{
     return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));
    }catch(IOException ex){return null;}
    return r.getUrl().getScheme().equals("https")?new WebResourceResponse("text/plain","UTF-8",null):null;
   }
  });
  web.addJavascriptInterface(ads,"CafeAds");
  setContentView(root);web.loadUrl(PAGE);
  new android.app.AlertDialog.Builder(this)
   .setTitle("Support Meowcha?")
   .setMessage("Allow Huawei Petal Ads to use device and network information for non-personalized ads this session? You can play offline or decline and keep playing.")
   .setPositiveButton("Allow",(dialog,which)->ads.enable())
   .setNegativeButton("No thanks",null).show();
 }
 @Override public void onPause(){web.evaluateJavascript("document.dispatchEvent(new Event('gamepause'))",null);ads.pause();web.onPause();super.onPause();}
 @Override public void onResume(){super.onResume();web.onResume();ads.resume();}
 @Override public void onBackPressed(){web.evaluateJavascript("document.dispatchEvent(new Event('gameback'))",null);}
 @Override public void onDestroy(){ads.destroy();web.destroy();super.onDestroy();}
}

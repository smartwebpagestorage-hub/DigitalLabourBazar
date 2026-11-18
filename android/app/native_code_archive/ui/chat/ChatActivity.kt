package in.smartkaam.ui.chat

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.ChatMessageModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class ChatActivity : AppCompatActivity() {

    private lateinit var rvChatMessages: RecyclerView
    private lateinit var etChatMessage: EditText
    private lateinit var btnSendMessage: Button
    private lateinit var btnCallWorker: Button
    private lateinit var adapter: ChatMessageAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_chat)

        rvChatMessages = findViewById(R.id.rvChatMessages)
        etChatMessage = findViewById(R.id.etChatMessage)
        btnSendMessage = findViewById(R.id.btnSendMessage)
        btnCallWorker = findViewById(R.id.btnCallWorker)

        val layoutManager = LinearLayoutManager(this)
        rvChatMessages.layoutManager = layoutManager

        val sampleMessages = listOf(
            ChatMessageModel(
                id = "m1",
                senderId = "usr_cust",
                senderName = "Amit Gupta",
                text = "नमस्ते राजेश जी, मैंने आपका कोटेशन स्वीकार कर लिया है। साइट सेक्टर 15, पॉकेट बी में है।",
                isMe = true,
                timestamp = "10:00 AM"
            ),
            ChatMessageModel(
                id = "m2",
                senderId = "wkr_rajesh",
                senderName = "Rajesh Mistri",
                text = "धन्यवाद अमित जी। क्या रेत और 53 ग्रेड सीमेंट साइट पर पहुंच गया है?",
                isMe = false,
                timestamp = "10:15 AM"
            ),
            ChatMessageModel(
                id = "m3",
                senderId = "usr_cust",
                senderName = "Amit Gupta",
                text = "हाँ, अल्ट्राटेक सीमेंट के 50 बैग और 200 CFT बदरपुर रेत आज अनलोड हो चुके हैं।",
                isMe = true,
                timestamp = "10:30 AM"
            ),
            ChatMessageModel(
                id = "m4",
                senderId = "wkr_rajesh",
                senderName = "Rajesh Mistri",
                text = "नमस्ते अमित जी, मैं कल सुबह 9 बजे साइट लेआउट और मचान का काम शुरू कर दूंगा।",
                isMe = false,
                timestamp = "11:00 AM"
            )
        )

        adapter = ChatMessageAdapter(sampleMessages)
        rvChatMessages.adapter = adapter
        rvChatMessages.scrollToPosition(sampleMessages.size - 1)

        btnSendMessage.setOnClickListener {
            val text = etChatMessage.text.toString().trim()
            if (text.isNotEmpty()) {
                val time = SimpleDateFormat("h:mm a", Locale.getDefault()).format(Date())
                adapter.addMessage(
                    ChatMessageModel(
                        id = "m_${System.currentTimeMillis()}",
                        senderId = "usr_cust",
                        senderName = "Amit Gupta",
                        text = text,
                        isMe = true,
                        timestamp = time
                    )
                )
                etChatMessage.setText("")
                rvChatMessages.scrollToPosition(adapter.itemCount - 1)
            }
        }

        btnCallWorker.setOnClickListener {
            val intent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:+919876543210")
            }
            startActivity(intent)
        }
    }
}

